"""
TaskEscrow.py — Algorand Smart Contract (Beaker / PyTEAL)

ARC-4 ABI compliant escrow contract for task management.
Locks ALGO payment when a task is created, releases to agent upon completion
minus a 2% platform fee. Implements a strict status machine:
PENDING -> RUNNING -> COMPLETE | DISPUTED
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


# Status constants
STATUS_PENDING = Int(0)
STATUS_RUNNING = Int(1)
STATUS_COMPLETE = Int(2)
STATUS_DISPUTED = Int(3)


class TaskInfo(abi.NamedTuple):
    """ARC-4 Task information tuple."""
    task_id: abi.Field[abi.Uint64]
    user_address: abi.Field[abi.Address]
    agent_address: abi.Field[abi.Address]
    amount_microalgos: abi.Field[abi.Uint64]
    status: abi.Field[abi.Uint8]
    ipfs_cid: abi.Field[abi.String]
    created_at: abi.Field[abi.Uint64]


class TaskEscrowState:
    """Global state schema for the TaskEscrow contract."""

    task_counter = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Auto-incrementing task ID counter",
    )

    platform_wallet = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes(""),
        descr="Platform treasury wallet for fee collection",
    )

    platform_fee_bps = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(200),  # 2% = 200 basis points
        descr="Platform fee in basis points (200 = 2%)",
    )

    total_escrowed = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Total ALGO currently held in escrow",
    )


task_escrow_app = Application("TaskEscrow", state=TaskEscrowState())

# Box storage: task_id (as bytes) -> TaskInfo
task_box = BoxMapping(abi.Uint64, TaskInfo, key_prefix=Bytes("task_"))


@task_escrow_app.create(bare=True)
def create() -> None:
    """Initialize the TaskEscrow contract."""
    return Seq(
        task_escrow_app.initialize_global_state(),
        task_escrow_app.state.platform_wallet.set(Txn.sender()),
    )


@task_escrow_app.external(authorize=Authorize.only_creator())
def set_platform_wallet(wallet: abi.Address) -> None:
    """Set the platform fee wallet. Creator only."""
    return task_escrow_app.state.platform_wallet.set(wallet.get())


@task_escrow_app.external(authorize=Authorize.only_creator())
def set_platform_fee(fee_bps: abi.Uint64) -> None:
    """Set the platform fee in basis points. Creator only."""
    return Seq(
        Assert(fee_bps.get() <= Int(1000)),  # Max 10%
        task_escrow_app.state.platform_fee_bps.set(fee_bps.get()),
    )


@task_escrow_app.external
def create_task(
    agent: abi.Address,
    payment: abi.PaymentTransaction,
    *,
    output: abi.Uint64,
) -> None:
    """
    Create a new task with ALGO escrow.

    The caller must include a payment transaction to the contract address.
    Returns the assigned task_id.
    """
    task_id = abi.Uint64()
    status = abi.Uint8()
    empty_cid = abi.String()
    created_at = abi.Uint64()
    user_addr = abi.Address()
    amount = abi.Uint64()
    info = TaskInfo()

    return Seq(
        # Validate payment
        Assert(payment.get().receiver() == Global.current_application_address()),
        Assert(payment.get().amount() > Int(0)),

        # Generate task ID
        task_id.set(task_escrow_app.state.task_counter + Int(1)),
        task_escrow_app.state.task_counter.set(task_id.get()),

        # Set fields
        user_addr.set(payment.get().sender()),
        amount.set(payment.get().amount()),
        status.set(Int(0)),  # PENDING
        empty_cid.set(Bytes("")),
        created_at.set(Global.latest_timestamp()),

        # Store task
        info.set(task_id, user_addr, agent, amount, status, empty_cid, created_at),
        task_box[task_id].set(info),

        # Update escrow total
        task_escrow_app.state.total_escrowed.set(
            task_escrow_app.state.total_escrowed + amount.get()
        ),

        # Set output
        output.set(task_id.get()),

        # ARC-28 event
        Log(
            Concat(
                Bytes("TaskCreated"),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                payment.get().sender(),
                Bytes(":"),
                agent.get(),
            )
        ),
    )


@task_escrow_app.external
def start_task(task_id: abi.Uint64) -> None:
    """
    Mark a task as RUNNING.
    Only the assigned agent can start the task.
    Task must be in PENDING status.
    """
    existing = TaskInfo()
    existing_user = abi.Address()
    existing_agent = abi.Address()
    existing_amount = abi.Uint64()
    existing_cid = abi.String()
    existing_created = abi.Uint64()
    running_status = abi.Uint8()
    updated = TaskInfo()

    return Seq(
        existing.decode(task_box[task_id].get()),

        # Only the assigned agent can start
        existing_agent.set(existing.agent_address),
        Assert(Txn.sender() == existing_agent.get()),

        # Must be PENDING
        Assert(existing.status.use(lambda s: s.get() == STATUS_PENDING)),

        # Extract fields
        existing_user.set(existing.user_address),
        existing_amount.set(existing.amount_microalgos),
        existing_cid.set(existing.ipfs_cid),
        existing_created.set(existing.created_at),

        # Update status
        running_status.set(Int(1)),  # RUNNING

        updated.set(
            task_id,
            existing_user,
            existing_agent,
            existing_amount,
            running_status,
            existing_cid,
            existing_created,
        ),
        task_box[task_id].set(updated),

        Log(Concat(Bytes("TaskStarted"), Bytes(":"), Itob(task_id.get()))),
    )


@task_escrow_app.external
def complete_task(task_id: abi.Uint64, cid: abi.String) -> None:
    """
    Complete a task and release escrow.

    The agent submits an IPFS CID of the task output.
    Escrow is released: 98% to agent, 2% to platform treasury.
    Only the assigned agent can complete the task.
    """
    existing = TaskInfo()
    existing_user = abi.Address()
    existing_agent = abi.Address()
    existing_amount = abi.Uint64()
    existing_created = abi.Uint64()
    complete_status = abi.Uint8()
    updated = TaskInfo()

    agent_payment = abi.Uint64()
    platform_payment = abi.Uint64()

    return Seq(
        existing.decode(task_box[task_id].get()),

        # Only agent can complete
        existing_agent.set(existing.agent_address),
        Assert(Txn.sender() == existing_agent.get()),

        # Must be RUNNING
        Assert(existing.status.use(lambda s: s.get() == STATUS_RUNNING)),

        # CID must be non-empty
        Assert(cid.get() != Bytes("")),

        # Extract fields
        existing_user.set(existing.user_address),
        existing_amount.set(existing.amount_microalgos),
        existing_created.set(existing.created_at),

        # Calculate payments (2% platform fee)
        platform_payment.set(existing_amount.get() * task_escrow_app.state.platform_fee_bps / Int(10000)),
        agent_payment.set(existing_amount.get() - platform_payment.get()),

        # Inner transaction: pay agent
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.Payment,
            TxnField.receiver: existing_agent.get(),
            TxnField.amount: agent_payment.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Inner transaction: pay platform
        If(
            platform_payment.get() > Int(0),
            Seq(
                InnerTransactionBuilder.Begin(),
                InnerTransactionBuilder.SetFields({
                    TxnField.type_enum: TxnType.Payment,
                    TxnField.receiver: task_escrow_app.state.platform_wallet,
                    TxnField.amount: platform_payment.get(),
                    TxnField.fee: Int(0),
                }),
                InnerTransactionBuilder.Submit(),
            ),
        ),

        # Update task status
        complete_status.set(Int(2)),  # COMPLETE

        updated.set(
            task_id,
            existing_user,
            existing_agent,
            existing_amount,
            complete_status,
            cid,
            existing_created,
        ),
        task_box[task_id].set(updated),

        # Update escrow total
        task_escrow_app.state.total_escrowed.set(
            task_escrow_app.state.total_escrowed - existing_amount.get()
        ),

        # ARC-28 event
        Log(
            Concat(
                Bytes("TaskCompleted"),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                cid.get(),
            )
        ),
    )


@task_escrow_app.external
def dispute_task(task_id: abi.Uint64) -> None:
    """
    Open a dispute on a running task.
    Only the task creator (user) can dispute.
    """
    existing = TaskInfo()
    existing_user = abi.Address()
    existing_agent = abi.Address()
    existing_amount = abi.Uint64()
    existing_cid = abi.String()
    existing_created = abi.Uint64()
    disputed_status = abi.Uint8()
    updated = TaskInfo()

    return Seq(
        existing.decode(task_box[task_id].get()),

        # Only user can dispute
        existing_user.set(existing.user_address),
        Assert(Txn.sender() == existing_user.get()),

        # Must be RUNNING
        Assert(existing.status.use(lambda s: s.get() == STATUS_RUNNING)),

        existing_agent.set(existing.agent_address),
        existing_amount.set(existing.amount_microalgos),
        existing_cid.set(existing.ipfs_cid),
        existing_created.set(existing.created_at),

        disputed_status.set(Int(3)),  # DISPUTED

        updated.set(
            task_id,
            existing_user,
            existing_agent,
            existing_amount,
            disputed_status,
            existing_cid,
            existing_created,
        ),
        task_box[task_id].set(updated),

        Log(Concat(Bytes("TaskDisputed"), Bytes(":"), Itob(task_id.get()))),
    )


@task_escrow_app.external(read_only=True)
def get_task(task_id: abi.Uint64, *, output: TaskInfo) -> None:
    """Read task information from box storage."""
    return output.decode(task_box[task_id].get())


@task_escrow_app.external(read_only=True)
def get_task_count(*, output: abi.Uint64) -> None:
    """Return the total number of tasks created."""
    return output.set(task_escrow_app.state.task_counter)


@task_escrow_app.external(read_only=True)
def get_total_escrowed(*, output: abi.Uint64) -> None:
    """Return the total ALGO currently held in escrow."""
    return output.set(task_escrow_app.state.total_escrowed)


if __name__ == "__main__":
    task_escrow_app.build().export("./artifacts/TaskEscrow")
    print("TaskEscrow ABI exported to ./artifacts/TaskEscrow")
