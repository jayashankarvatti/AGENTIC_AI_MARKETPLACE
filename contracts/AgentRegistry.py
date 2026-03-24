"""
AgentRegistry.py — Algorand Smart Contract (Beaker / PyTEAL)

ARC-4 ABI compliant contract for registering AI agents on-chain.
Agents stake a minimum of 50 ALGO collateral on registration.
Stores agent metadata in global state and emits ARC-28 events.
"""

from beaker import Application, GlobalStateValue, Authorize, consts
from beaker.lib.storage import BoxMapping
from pyteal import (
    Approve,
    Assert,
    Bytes,
    Concat,
    Global,
    If,
    InnerTransactionBuilder,
    Int,
    Log,
    Reject,
    Seq,
    TealType,
    Txn,
    abi,
)


class AgentInfo(abi.NamedTuple):
    """ARC-4 Agent information tuple."""
    agent_address: abi.Field[abi.Address]
    name: abi.Field[abi.String]
    description: abi.Field[abi.String]
    service_type: abi.Field[abi.String]
    price_microalgos: abi.Field[abi.Uint64]
    collateral: abi.Field[abi.Uint64]
    reputation_score: abi.Field[abi.Uint64]
    is_active: abi.Field[abi.Bool]


class AgentRegistryState:
    """Global state schema for the AgentRegistry contract."""

    total_agents = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Total number of registered agents",
    )

    platform_wallet = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes(""),
        descr="Platform treasury wallet address",
    )

    min_collateral = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(50_000_000),  # 50 ALGO in microALGOs
        descr="Minimum collateral required for agent registration",
    )


# Box mapping: agent address -> encoded AgentInfo
agent_registry_app = Application("AgentRegistry", state=AgentRegistryState())

# Box storage for agent data keyed by address
agent_box = BoxMapping(abi.Address, AgentInfo, key_prefix=Bytes("agent_"))


@agent_registry_app.create(bare=True)
def create() -> None:
    """Initialize the AgentRegistry contract."""
    return Seq(
        agent_registry_app.initialize_global_state(),
        agent_registry_app.state.platform_wallet.set(Txn.sender()),
    )


@agent_registry_app.external(authorize=Authorize.only_creator())
def set_platform_wallet(wallet: abi.Address) -> None:
    """Set the platform treasury wallet address. Creator only."""
    return agent_registry_app.state.platform_wallet.set(wallet.get())


@agent_registry_app.external(authorize=Authorize.only_creator())
def set_min_collateral(amount: abi.Uint64) -> None:
    """Set minimum collateral amount. Creator only."""
    return agent_registry_app.state.min_collateral.set(amount.get())


@agent_registry_app.external
def register_agent(
    name: abi.String,
    description: abi.String,
    service_type: abi.String,
    price: abi.Uint64,
    payment: abi.PaymentTransaction,
) -> None:
    """
    Register a new AI agent on-chain.

    The caller must include a payment transaction of at least min_collateral
    (default 50 ALGO) as collateral staking.
    """
    agent_addr = abi.Address()
    collateral_amt = abi.Uint64()
    reputation = abi.Uint64()
    is_active = abi.Bool()
    info = AgentInfo()

    return Seq(
        # Validate payment
        Assert(payment.get().receiver() == Global.current_application_address()),
        Assert(payment.get().amount() >= agent_registry_app.state.min_collateral),

        # Set values
        agent_addr.set(payment.get().sender()),
        collateral_amt.set(payment.get().amount()),
        reputation.set(Int(0)),
        is_active.set(Int(1)),

        # Encode AgentInfo tuple
        info.set(agent_addr, name, description, service_type, price, collateral_amt, reputation, is_active),

        # Store in box
        agent_box[agent_addr].set(info),

        # Increment counter
        agent_registry_app.state.total_agents.set(
            agent_registry_app.state.total_agents + Int(1)
        ),

        # ARC-28 event: AgentRegistered(address, name, service_type, collateral)
        Log(
            Concat(
                Bytes("AgentRegistered"),
                Bytes(":"),
                payment.get().sender(),
                Bytes(":"),
                name.get(),
                Bytes(":"),
                service_type.get(),
            )
        ),
    )


@agent_registry_app.external
def update_agent(
    name: abi.String,
    description: abi.String,
    service_type: abi.String,
    price: abi.Uint64,
) -> None:
    """
    Update an existing agent's metadata.
    Only the agent owner (sender) can update their own info.
    """
    agent_addr = abi.Address()
    existing = AgentInfo()
    existing_collateral = abi.Uint64()
    existing_reputation = abi.Uint64()
    existing_active = abi.Bool()
    updated = AgentInfo()

    return Seq(
        agent_addr.set(Txn.sender()),

        # Must exist
        existing.decode(agent_box[agent_addr].get()),

        # Preserve collateral, reputation, active status
        existing_collateral.set(existing.collateral),
        existing_reputation.set(existing.reputation_score),
        existing_active.set(existing.is_active),

        # Rebuild with updated fields
        updated.set(
            agent_addr,
            name,
            description,
            service_type,
            price,
            existing_collateral,
            existing_reputation,
            existing_active,
        ),

        agent_box[agent_addr].set(updated),

        # ARC-28 event
        Log(Concat(Bytes("AgentUpdated"), Bytes(":"), Txn.sender())),
    )


@agent_registry_app.external
def deactivate_agent() -> None:
    """Deactivate an agent. Only the agent owner can deactivate."""
    agent_addr = abi.Address()
    existing = AgentInfo()
    existing_name = abi.String()
    existing_desc = abi.String()
    existing_stype = abi.String()
    existing_price = abi.Uint64()
    existing_collateral = abi.Uint64()
    existing_reputation = abi.Uint64()
    is_inactive = abi.Bool()
    updated = AgentInfo()

    return Seq(
        agent_addr.set(Txn.sender()),

        existing.decode(agent_box[agent_addr].get()),

        # Extract existing fields
        existing_name.set(existing.name),
        existing_desc.set(existing.description),
        existing_stype.set(existing.service_type),
        existing_price.set(existing.price_microalgos),
        existing_collateral.set(existing.collateral),
        existing_reputation.set(existing.reputation_score),
        is_inactive.set(Int(0)),  # Set to inactive

        updated.set(
            agent_addr,
            existing_name,
            existing_desc,
            existing_stype,
            existing_price,
            existing_collateral,
            existing_reputation,
            is_inactive,
        ),

        agent_box[agent_addr].set(updated),

        Log(Concat(Bytes("AgentDeactivated"), Bytes(":"), Txn.sender())),
    )


@agent_registry_app.external(read_only=True)
def get_agent(agent_address: abi.Address, *, output: AgentInfo) -> None:
    """Read agent information from box storage."""
    return output.decode(agent_box[agent_address].get())


@agent_registry_app.external(read_only=True)
def get_total_agents(*, output: abi.Uint64) -> None:
    """Return the total number of registered agents."""
    return output.set(agent_registry_app.state.total_agents)


@agent_registry_app.external(authorize=Authorize.only_creator())
def update_reputation(
    agent_address: abi.Address,
    new_score: abi.Uint64,
) -> None:
    """
    Update an agent's reputation score. Called by ReputationDAO or platform.
    Score is stored as integer * 100 for 2-decimal precision.
    """
    existing = AgentInfo()
    existing_name = abi.String()
    existing_desc = abi.String()
    existing_stype = abi.String()
    existing_price = abi.Uint64()
    existing_collateral = abi.Uint64()
    existing_active = abi.Bool()
    updated = AgentInfo()

    return Seq(
        existing.decode(agent_box[agent_address].get()),

        existing_name.set(existing.name),
        existing_desc.set(existing.description),
        existing_stype.set(existing.service_type),
        existing_price.set(existing.price_microalgos),
        existing_collateral.set(existing.collateral),
        existing_active.set(existing.is_active),

        updated.set(
            agent_address,
            existing_name,
            existing_desc,
            existing_stype,
            existing_price,
            existing_collateral,
            new_score,
            existing_active,
        ),

        agent_box[agent_address].set(updated),

        Log(Concat(Bytes("ReputationUpdated"), Bytes(":"), agent_address.get())),
    )


if __name__ == "__main__":
    agent_registry_app.build().export("./artifacts/AgentRegistry")
    print("AgentRegistry ABI exported to ./artifacts/AgentRegistry")
