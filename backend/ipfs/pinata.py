"""
Pinata IPFS integration
"""

import os
import requests
import json

PINATA_API_KEY = os.getenv("PINATA_API_KEY")
PINATA_SECRET_KEY = os.getenv("PINATA_SECRET_KEY")
PINATA_API_URL = "https://api.pinata.cloud"

headers = {
    "pinata_api_key": PINATA_API_KEY,
    "pinata_secret_api_key": PINATA_SECRET_KEY,
}


async def pin_to_ipfs(content: str) -> str:
    """
    Upload content to IPFS via Pinata API.
    Returns the IPFS CID.
    """
    try:
        files = {
            'file': ('output.json', content),
        }
        
        response = requests.post(
            f"{PINATA_API_URL}/pinning/pinFileToIPFS",
            files=files,
            headers=headers,
            timeout=30,
        )
        response.raise_for_status()
        
        data = response.json()
        return data.get("IpfsHash")
    except Exception as e:
        raise Exception(f"Failed to pin to IPFS: {str(e)}")


async def get_ipfs_pin_status(cid: str) -> dict:
    """
    Check pin status for a CID.
    """
    try:
        response = requests.get(
            f"{PINATA_API_URL}/data/pinList?hashContains={cid}",
            headers=headers,
            timeout=10,
        )
        response.raise_for_status()
        
        data = response.json()
        rows = data.get("rows", [])
        
        if rows:
            return rows[0]
        return None
    except Exception as e:
        raise Exception(f"Failed to check pin status: {str(e)}")


async def unpin_ipfs(cid: str) -> bool:
    """
    Remove pin from IPFS.
    """
    try:
        response = requests.delete(
            f"{PINATA_API_URL}/pinning/unpin/{cid}",
            headers=headers,
            timeout=10,
        )
        response.raise_for_status()
        return True
    except Exception as e:
        raise Exception(f"Failed to unpin from IPFS: {str(e)}")
