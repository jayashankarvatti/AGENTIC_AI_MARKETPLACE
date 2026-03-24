"""
deploy_all.py — Deploy script for AlgoAgents Smart Contracts

Compiles and deploys AgentRegistry, TaskEscrow, PaymentSettle, and ReputationDAO
to the configured Algorand network using Beaker.
"""

import sys
import os
import json
from pathlib import Path

# Add project root to sys.path
sys.path.append(str(Path(__file__).parent.parent.parent))

from algosdk.atomic_transaction_composer import TransactionWithSigner
from algosdk.transaction import PaymentTxn
from algosdk.mnemonic import to_private_key
from algosdk.account import address_from_private_key
from beaker.client import ApplicationClient

from contracts.deploy.config import get_algod_client, get_deployer_mnemonic
from contracts.AgentRegistry import agent_registry_app
from contracts.TaskEscrow import task_escrow_app
from contracts.PaymentSettle import payment_settle_app
from contracts.ReputationDAO import reputation_dao_app


def deploy():
    """Deploy all smart contracts"""
    print("=" * 70)
    print("🚀 AlgoAgents Smart Contract Deployment")
    print("=" * 70)
    
    client = get_algod_client()
    mnemonic = get_deployer_mnemonic()
    private_key = to_private_key(mnemonic)
    deployer_address = address_from_private_key(private_key)
    
    print(f"\n📡 Network: Testnet")
    print(f"👤 Deployer: {deployer_address}")
    print(f"💰 Account balance: {client.account_info(deployer_address)['amount'] / 1e6:.2f} ALGO\n")
    private_key = to_private_key(mnemonic)
    deployer = address_from_private_key(private_key)
    signer = lambda txn, _: txn.sign(private_key)

    print(f"Deploying contracts from wallet: {deployer}")

    # 1. Deploy AgentRegistry
    print("\nDeploying AgentRegistry...")
    registry_client = ApplicationClient(
        client=client,
        app=agent_registry_app,
        signer=signer,
    )
    registry_app_id, registry_app_addr, txid = registry_client.create()
    print(f"AgentRegistry App ID: {registry_app_id}")
    print(f"AgentRegistry Address: {registry_app_addr}")

    # 2. Deploy TaskEscrow
    print("\nDeploying TaskEscrow...")
    escrow_client = ApplicationClient(
        client=client,
        app=task_escrow_app,
        signer=signer,
    )
    escrow_app_id, escrow_app_addr, txid = escrow_client.create()
    print(f"TaskEscrow App ID: {escrow_app_id}")
    print(f"TaskEscrow Address: {escrow_app_addr}")

    # 3. Deploy PaymentSettle
    print("\nDeploying PaymentSettle...")
    payment_client = ApplicationClient(
        client=client,
        app=payment_settle_app,
        signer=signer,
    )
    payment_app_id, payment_app_addr, txid = payment_client.create()
    print(f"PaymentSettle App ID: {payment_app_id}")
    print(f"PaymentSettle Address: {payment_app_addr}")

    # 4. Deploy ReputationDAO
    print("\nDeploying ReputationDAO...")
    dao_client = ApplicationClient(
        client=client,
        app=reputation_dao_app,
        signer=signer,
    )
    dao_app_id, dao_app_addr, txid = dao_client.create()
    print(f"ReputationDAO App ID: {dao_app_id}")
    print(f"ReputationDAO Address: {dao_app_addr}")

    # Post-deployment configuration
    print("\nFunding App accounts for Min Balance requirements...")
    sp = client.suggested_params()
    fund_amt = 2_000_000  # 2 ALGO each for box storage min balance

    for addr in [registry_app_addr, escrow_app_addr, payment_app_addr, dao_app_addr]:
        ptxn = PaymentTxn(deployer, sp, addr, fund_amt)
        stxn = ptxn.sign(private_key)
        txid = client.send_transaction(stxn)
        print(f"Funded {addr} with 2 ALGO (TxID: {txid})")

    # Configure ReputationDAO
    print("\nConfiguring ReputationDAO...")
    dao_client.call(
        "configure",
        registry_app_id=registry_app_id,
        slash_threshold=5,
        platform_wallet=deployer,
    )

    print("\n=== DEPLOYMENT COMPLETE ===")
    print("Please update your .env file with the following values:")
    print(f"AGENT_REGISTRY_APP_ID={registry_app_id}")
    print(f"TASK_ESCROW_APP_ID={escrow_app_id}")
    print(f"PAYMENT_SETTLE_APP_ID={payment_app_id}")
    print(f"REPUTATION_DAO_APP_ID={dao_app_id}")
    print(f"PLATFORM_WALLET_ADDRESS={deployer}")


if __name__ == "__main__":
    deploy()
