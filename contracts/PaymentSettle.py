"""
PaymentSettle.py — Algorand Smart Contract (Beaker / PyTEAL)

ARC-4 ABI compliant contract for atomic payment settlements.
Handles payment splits: 98% to agent, 2% to platform treasury.
Supports both ALGO and ARC-20 ASA token payments.
Records each settlement on-chain with timestamp.
"""

from beaker import Application, GlobalStateValue, Authorize
from beaker.lib.storage import BoxMapping
from pyteal import (
    Assert,
    Bytes,
    Concat,
    Global,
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


class SettlementRecord(abi.NamedTuple):
    """On-chain settlement record."""
    task_id: abi.Field[abi.Uint64]
    agent_address: abi.Field[abi.Address]
    total_amount: abi.Field[abi.Uint64]
    agent_amount: abi.Field[abi.Uint64]
    platform_amount: abi.Field[abi.Uint64]
    asset_id: abi.Field[abi.Uint64]
    timestamp: abi.Field[abi.Uint64]


class PaymentSettleState:
    """Global state schema for the PaymentSettle contract."""

    total_settlements = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Total number of settlements processed",
    )

    total_volume_algo = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(0),
        descr="Total ALGO volume settled (in microALGOs)",
    )

    platform_wallet = GlobalStateValue(
        stack_type=TealType.bytes,
        default=Bytes(""),
        descr="Platform treasury wallet address",
    )

    fee_bps = GlobalStateValue(
        stack_type=TealType.uint64,
        default=Int(200),  # 2% = 200 basis points
        descr="Platform fee in basis points",
    )


payment_settle_app = Application("PaymentSettle", state=PaymentSettleState())

# Box storage: settlement_id -> SettlementRecord
settlement_box = BoxMapping(abi.Uint64, SettlementRecord, key_prefix=Bytes("settle_"))


@payment_settle_app.create(bare=True)
def create() -> None:
    """Initialize the PaymentSettle contract."""
    return Seq(
        payment_settle_app.initialize_global_state(),
        payment_settle_app.state.platform_wallet.set(Txn.sender()),
    )


@payment_settle_app.external(authorize=Authorize.only_creator())
def set_platform_wallet(wallet: abi.Address) -> None:
    """Set the platform treasury wallet. Creator only."""
    return payment_settle_app.state.platform_wallet.set(wallet.get())


@payment_settle_app.external(authorize=Authorize.only_creator())
def set_fee(fee_bps: abi.Uint64) -> None:
    """Set the platform fee in basis points. Max 10%. Creator only."""
    return Seq(
        Assert(fee_bps.get() <= Int(1000)),
        payment_settle_app.state.fee_bps.set(fee_bps.get()),
    )


@payment_settle_app.external
def settle(
    task_id: abi.Uint64,
    agent: abi.Address,
    amount: abi.Uint64,
    payment: abi.PaymentTransaction,
) -> None:
    """
    Settle an ALGO payment for a completed task.

    Splits payment: agent receives (100% - fee), platform receives fee.
    Must include a payment transaction covering the full amount.
    """
    agent_amount = abi.Uint64()
    platform_amount = abi.Uint64()
    settlement_id = abi.Uint64()
    asset_zero = abi.Uint64()
    timestamp = abi.Uint64()
    record = SettlementRecord()

    return Seq(
        # Validate payment
        Assert(payment.get().receiver() == Global.current_application_address()),
        Assert(payment.get().amount() >= amount.get()),

        # Calculate split
        platform_amount.set(
            amount.get() * payment_settle_app.state.fee_bps / Int(10000)
        ),
        agent_amount.set(amount.get() - platform_amount.get()),

        # Pay agent
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.Payment,
            TxnField.receiver: agent.get(),
            TxnField.amount: agent_amount.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Pay platform
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.Payment,
            TxnField.receiver: payment_settle_app.state.platform_wallet,
            TxnField.amount: platform_amount.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Record settlement
        settlement_id.set(payment_settle_app.state.total_settlements + Int(1)),
        payment_settle_app.state.total_settlements.set(settlement_id.get()),

        asset_zero.set(Int(0)),
        timestamp.set(Global.latest_timestamp()),

        record.set(task_id, agent, amount, agent_amount, platform_amount, asset_zero, timestamp),
        settlement_box[settlement_id].set(record),

        # Update volume
        payment_settle_app.state.total_volume_algo.set(
            payment_settle_app.state.total_volume_algo + amount.get()
        ),

        # ARC-28 event
        Log(
            Concat(
                Bytes("PaymentSettled"),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                agent.get(),
                Bytes(":"),
                Itob(amount.get()),
            )
        ),
    )


@payment_settle_app.external
def settle_asa(
    task_id: abi.Uint64,
    agent: abi.Address,
    asset_id: abi.Uint64,
    amount: abi.Uint64,
    asa_transfer: abi.AssetTransferTransaction,
) -> None:
    """
    Settle an ASA (ARC-20) token payment for a completed task.

    The caller must include an asset transfer transaction to the contract.
    """
    agent_amount = abi.Uint64()
    platform_amount = abi.Uint64()
    settlement_id = abi.Uint64()
    timestamp = abi.Uint64()
    record = SettlementRecord()

    return Seq(
        # Validate ASA transfer
        Assert(asa_transfer.get().asset_receiver() == Global.current_application_address()),
        Assert(asa_transfer.get().xfer_asset() == asset_id.get()),
        Assert(asa_transfer.get().asset_amount() >= amount.get()),

        # Calculate split
        platform_amount.set(
            amount.get() * payment_settle_app.state.fee_bps / Int(10000)
        ),
        agent_amount.set(amount.get() - platform_amount.get()),

        # Pay agent ASA
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetTransfer,
            TxnField.xfer_asset: asset_id.get(),
            TxnField.asset_receiver: agent.get(),
            TxnField.asset_amount: agent_amount.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Pay platform ASA
        InnerTransactionBuilder.Begin(),
        InnerTransactionBuilder.SetFields({
            TxnField.type_enum: TxnType.AssetTransfer,
            TxnField.xfer_asset: asset_id.get(),
            TxnField.asset_receiver: payment_settle_app.state.platform_wallet,
            TxnField.asset_amount: platform_amount.get(),
            TxnField.fee: Int(0),
        }),
        InnerTransactionBuilder.Submit(),

        # Record settlement
        settlement_id.set(payment_settle_app.state.total_settlements + Int(1)),
        payment_settle_app.state.total_settlements.set(settlement_id.get()),

        timestamp.set(Global.latest_timestamp()),
        record.set(task_id, agent, amount, agent_amount, platform_amount, asset_id, timestamp),
        settlement_box[settlement_id].set(record),

        # ARC-28 event
        Log(
            Concat(
                Bytes("ASAPaymentSettled"),
                Bytes(":"),
                Itob(task_id.get()),
                Bytes(":"),
                Itob(asset_id.get()),
                Bytes(":"),
                Itob(amount.get()),
            )
        ),
    )


@payment_settle_app.external(read_only=True)
def get_settlement(settlement_id: abi.Uint64, *, output: SettlementRecord) -> None:
    """Read a settlement record."""
    return output.decode(settlement_box[settlement_id].get())


@payment_settle_app.external(read_only=True)
def get_total_settlements(*, output: abi.Uint64) -> None:
    """Return total number of settlements."""
    return output.set(payment_settle_app.state.total_settlements)


@payment_settle_app.external(read_only=True)
def get_total_volume(*, output: abi.Uint64) -> None:
    """Return total ALGO volume settled."""
    return output.set(payment_settle_app.state.total_volume_algo)


if __name__ == "__main__":
    payment_settle_app.build().export("./artifacts/PaymentSettle")
    print("PaymentSettle ABI exported to ./artifacts/PaymentSettle")
