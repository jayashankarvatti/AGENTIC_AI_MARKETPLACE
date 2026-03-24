import os
from algosdk.v2client.algod import AlgodClient
from dotenv import load_dotenv

load_dotenv()

def get_algod_client() -> AlgodClient:
    """Returns an Algod Client configured from environment variables."""
    algod_address = os.environ.get("ALGORAND_NODE_URL", "http://localhost:4001")
    algod_token = os.environ.get("ALGORAND_NODE_TOKEN", "a" * 64)
    return AlgodClient(algod_token, algod_address)

def get_deployer_mnemonic() -> str:
    """Returns the mnemonic for the deployer account."""
    mnemonic = os.environ.get("PLATFORM_WALLET_MNEMONIC")
    if not mnemonic:
        # Fallback to local sandbox default account 0 for development
        # Try importing algosdk.kmd if we need to get dev accounts programmatically
        # Here we just raise an error to ensure .env is set
        raise ValueError("PLATFORM_WALLET_MNEMONIC not set in .env")
    return mnemonic
