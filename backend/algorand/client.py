"""
Algorand client setup and helper functions
"""

import os
from algosdk.v2client import algod, indexer

ALGORAND_NODE_URL = os.getenv(
    "ALGORAND_NODE_URL",
    "https://testnet-api.algonode.cloud"
)

ALGORAND_INDEXER_URL = os.getenv(
    "ALGORAND_INDEXER_URL",
    "https://testnet-idx.algonode.cloud"
)

# Initialize clients
algod_client = algod.AlgodV2('', ALGORAND_NODE_URL, 443)
indexer_client = indexer.IndexerClient('', ALGORAND_INDEXER_URL, 443)


def get_account_info(address: str):
    """Get account information"""
    try:
        account_info = algod_client.account_info(address)
        return account_info
    except Exception as e:
        raise Exception(f"Failed to fetch account info: {str(e)}")


def get_suggested_params():
    """Get suggested transaction parameters"""
    try:
        params = algod_client.suggested_params()
        return params
    except Exception as e:
        raise Exception(f"Failed to get suggested params: {str(e)}")


def get_transaction_info(tx_id: str):
    """Get transaction information"""
    try:
        tx_info = algod_client.pending_transaction_info(tx_id)
        return tx_info
    except Exception as e:
        # Try indexer if not pending
        try:
            txn_list = indexer_client.search_transactions(txid=tx_id)
            if txn_list["transactions"]:
                return txn_list["transactions"][0]
        except:
            pass
        raise Exception(f"Failed to fetch transaction: {str(e)}")


def send_transaction(txn_signed):
    """Send a signed transaction"""
    try:
        tx_id = algod_client.send_transaction(txn_signed)
        return tx_id
    except Exception as e:
        raise Exception(f"Failed to send transaction: {str(e)}")


def wait_for_confirmation(tx_id: str, max_rounds: int = 1000):
    """Wait for transaction confirmation"""
    last_round = algod_client.status()["last-round"]
    current_round = 0

    while current_round < max_rounds:
        try:
            tx_info = algod_client.pending_transaction_info(tx_id)
            if tx_info["confirmed-round"] > 0:
                return tx_info
        except:
            pass

        last_round += 1
        algod_client.status_after_block(last_round)
        current_round += 1

    raise Exception(f"Transaction not confirmed after {max_rounds} rounds")


def search_transactions(address: str, limit: int = 50, skip: int = 0):
    """Search transactions for an address"""
    try:
        txn_list = indexer_client.search_transactions(address=address, limit=limit)
        return txn_list.get("transactions", [])
    except Exception as e:
        raise Exception(f"Failed to search transactions: {str(e)}")
