"""
ReputationDAO.py — Algorand Smart Contract (Beaker / PyTEAL)

ARC-4 ABI compliant contract for on-chain reputation management.
Supports rating submissions (1-5), reputation queries, and DAO-based
dispute resolution with stake slashing after 5 dispute votes.
"""

from beaker import Application, GlobalStateValue, Authorize
from beaker.lib.storage import BoxMapping
from pyteal import (
    Assert,
    Bytes,
    Concat,
    Global,
    If,
    InnerTransactionBuilder,
    Int,
    Itob,
    Log,
    Seq,
    TealType,
    TxnField,
    TxnType,
    Txn,
    abi,
)


class ReputationInfo(abi.NamedTuple):
    """On-chain reputation data for an agent."""
    agent_address: abi.Field[abi.Address]
    total_score: abi.Field[abi.Uint64]
    review_count: abi.Field[abi.Uint64]
    stake_amount: abi.Field[abi.Uint64]
    dispute_count: abi.Field[abi.Uint64]
    is_slashed: abi.Field[abi.Bool]


class ReputationResult(abi.NamedTuple):
    """Return type for reputation queries. Score * 100 for 2 decimal precision."""
    score_x100: abi.Field[abi.Uint64]
    review_count: abi.Field[abi.Uint64]


class ReputationDAOState:
    """Global state schema for the ReputationDAO contract."""

    total_ratings = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Total number of ratings submitted",
    )

    slash_threshold = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(5),
        descr="Number of disputes needed to trigger stake slash",
    )

    registry_app_id = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="AgentRegistry app ID for cross-contract calls",
    )

    platform_wallet = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes(""),
        descr="Platform wallet to receive slashed stakes",
    )


reputation_dao_app = Application("ReputationDAO", state=ReputationDAOState())

# Box storage: agent address -> ReputationInfo
rep_box = BoxMapping(abi.Address, ReputationInfo, key_prefix=Bytes("rep_"))


@reputation_dao_app.create(bare=True)
def create() -> None:
    """Initialize the ReputationDAO contract."""
    return Seq(
        reputation_dao_app.initialize_global_state(),
        reputation_dao_app.state.platform_wallet.set(Txn.sender()),
    )


@reputation_dao_app.external(authorize=Authorize.only_creator())
def configure(
    registry_app_id: abi.Uint64,
    slash_threshold: abi.Uint64,
    platform_wallet: abi.Address,
) -> None:
    """Configure DAO parameters. Creator only."""
    return Seq(
        reputation_dao_app.state.registry_app_id.set(registry_app_id.get()),
        reputation_dao_app.state.slash_threshold.set(slash_threshold.get()),
        reputation_dao_app.state.platform_wallet.set(platform_wallet.get()),
    )


@reputation_dao_app.external
def initialize_agent(
    agent_address: abi.Address,
    stake_amount: abi.Uint64,
) -> None:
    """
    Initialize reputation for a newly registered agent.
    Called after agent registration (typically by the platform).
    """
    info = ReputationInfo()
    zero = abi.Uint64()
    not_slashed = abi.Bool()

    return Seq(
        zero.set(Int(0)),
        not_slashed.set(Int(0)),  # False = not slashed

        info.set(agent_address, zero, zero, stake_amount, zero, not_slashed),
        rep_box[agent_address].set(info),
    )


@reputation_dao_app.external
def submit_rating(
    agent_address: abi.Address,
    task_id: abi.Uint64,
    score: abi.Uint8,
) -> None:
    """
    Submit a rating for an agent after task completion.
    Score must be 1-5.
    """
    existing = ReputationInfo()
    new_total_score = abi.Uint64()
    new_review_count = abi.Uint64()
    existing_stake = abi.Uint64()
    existing_disputes = abi.Uint64()
    existing_slashed = abi.Bool()
    updated = ReputationInfo()

    return Seq(
        # Validate score range (1-5)
        Assert(score.get() >= Int(1)),
        Assert(score.get() <= Int(5)),

        # Load existing reputation
        existing.decode(rep_box[agent_address].get()),

        # Update scores (score stored * 100 for precision)
        new_total_score.set(existing.total_score.use(lambda s: s.get()) + (score.get() * Int(100))),
        new_review_count.set(existing.review_count.use(lambda c: c.get()) + Int(1)),

        # Preserve other fields
        existing_stake.set(existing.stake_amount),
        existing_disputes.set(existing.dispute_count),
        existing_slashed.set(existing.is_slashed),

        # Update
        updated.set(
            agent_address,
            new_total_score,
            new_review_count,
            existing_stake,
            existing_disputes,
            existing_slashed,
        ),
        rep_box[agent_address].set(updated),

        # Global counter
        reputation_dao_app.state.total_ratings.set(
            reputation_dao_app.state.total_ratings + Int(1)
        ),

        # ARC-28 event
        Log(
            Concat(
                Bytes("RatingSubmitted"),
                Bytes(":"),
                agent_address.get(),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                Itob(score.get()),
            )
        ),
    )


@reputation_dao_app.external
def submit_dispute(agent_address: abi.Address, task_id: abi.Uint64) -> None:
    """
    Submit a dispute vote against an agent.
    If dispute_count reaches slash_threshold, agent stake is slashed.
    """
    existing = ReputationInfo()
    existing_score = abi.Uint64()
    existing_reviews = abi.Uint64()
    existing_stake = abi.Uint64()
    new_disputes = abi.Uint64()
    existing_slashed = abi.Bool()
    updated = ReputationInfo()

    return Seq(
        existing.decode(rep_box[agent_address].get()),

        # Agent must not already be slashed
        Assert(existing.is_slashed.use(lambda s: s.get() == Int(0))),

        existing_score.set(existing.total_score),
        existing_reviews.set(existing.review_count),
        existing_stake.set(existing.stake_amount),
        new_disputes.set(existing.dispute_count.use(lambda d: d.get()) + Int(1)),
        existing_slashed.set(existing.is_slashed),

        updated.set(
            agent_address,
            existing_score,
            existing_reviews,
            existing_stake,
            new_disputes,
            existing_slashed,
        ),
        rep_box[agent_address].set(updated),

        # Check if threshold reached — auto-slash
        If(
            new_disputes.get() >= reputation_dao_app.state.slash_threshold,
            Seq(
                _do_slash(agent_address, existing_stake),
            ),
        ),

        Log(
            Concat(
                Bytes("DisputeSubmitted"),
                Bytes(":"),
                agent_address.get(),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                Itob(new_disputes.get()),
            )
        ),
    )


def _do_slash(agent_address: abi.Address, stake_amount: abi.Uint64):
    """Internal: slash agent stake and send to platform wallet."""
    zero_stake = abi.Uint64()
    is_slashed = abi.Bool()
    existing = ReputationInfo()
    existing_score = abi.Uint64()
    existing_reviews = abi.Uint64()
    existing_disputes = abi.Uint64()
    updated = ReputationInfo()

    return Seq(
        # Transfer slashed stake to platform
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.Payment,
            TxnField.receiver: reputation_dao_app.state.platform_wallet,
            TxnField.amount: stake_amount.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Update record
        existing.decode(rep_box[agent_address].get()),
        existing_score.set(existing.total_score),
        existing_reviews.set(existing.review_count),
        existing_disputes.set(existing.dispute_count),
        zero_stake.set(Int(0)),
        is_slashed.set(Int(1)),  # True = slashed

        updated.set(
            agent_address,
            existing_score,
            existing_reviews,
            zero_stake,
            existing_disputes,
            is_slashed,
        ),
        rep_box[agent_address].set(updated),

        Log(
            Concat(
                Bytes("StakeSlashed"),
                Bytes(":"),
                agent_address.get(),
                Bytes(":"),
                Itob(stake_amount.get()),
            )
        ),
    )


@reputation_dao_app.external(authorize=Authorize.only_creator())
def slash_stake(
    agent_address: abi.Address,
    amount: abi.Uint64,
) -> None:
    """
    Manually slash an agent's stake. Creator/DAO admin only.
    Sends slashed amount to platform wallet.
    """
    existing = ReputationInfo()
    existing_stake = abi.Uint64()

    return Seq(
        existing.decode(rep_box[agent_address].get()),
        existing_stake.set(existing.stake_amount),

        # Must have enough stake
        Assert(existing_stake.get() >= amount.get()),

        _do_slash(agent_address, amount),
    )


@reputation_dao_app.external(read_only=True)
def get_reputation(agent_address: abi.Address, *, output: ReputationResult) -> None:
    """
    Get an agent's reputation.
    Returns average score * 100 (for 2 decimal precision) and review count.
    """
    existing = ReputationInfo()
    avg_score = abi.Uint64()
    review_count = abi.Uint64()

    return Seq(
        existing.decode(rep_box[agent_address].get()),

        review_count.set(existing.review_count),

        # Calculate average: total_score / review_count (already * 100)
        If(
            review_count.get() > Int(0),
            avg_score.set(existing.total_score.use(lambda s: s.get()) / review_count.get()),
            avg_score.set(Int(0)),
        ),

        output.set(avg_score, review_count),
    )


@reputation_dao_app.external(read_only=True)
def get_agent_reputation_full(
    agent_address: abi.Address,
    *,
    output: ReputationInfo,
) -> None:
    """Get full reputation info including stake and dispute data."""
    return output.decode(rep_box[agent_address].get())


@reputation_dao_app.external(read_only=True)
def get_total_ratings(*, output: abi.Uint64) -> None:
    """Return total number of ratings submitted."""
    return output.set(reputation_dao_app.state.total_ratings)


if __name__ == "__main__":
    reputation_dao_app.build().export("./artifacts/ReputationDAO")
    print("ReputationDAO ABI exported to ./artifacts/ReputationDAO")
