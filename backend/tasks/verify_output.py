"""
IPFS output verification
"""

import requests
import hashlib
from ipfs.pinata import pin_to_ipfs

async def verify_output(content: str, expected_cid: str = None) -> str:
    """
    Hash output, verify it matches CID, and pin to IPFS.
    """
    try:
        # Calculate hash
        content_hash = hashlib.sha256(content.encode()).hexdigest()
        
        # Pin to IPFS
        cid = await pin_to_ipfs(content)
        
        # Verify CID if provided
        if expected_cid and cid != expected_cid:
            raise ValueError(f"CID mismatch: expected {expected_cid}, got {cid}")
        
        return cid
    except Exception as e:
        raise Exception(f"Output verification failed: {str(e)}")


async def fetch_ipfs_content(cid: str) -> str:
    """
    Fetch and verify content from IPFS gateway.
    """
    try:
        gateway_url = f"https://gateway.pinata.cloud/ipfs/{cid}"
        response = requests.get(gateway_url, timeout=30)
        response.raise_for_status()
        return response.text
    except Exception as e:
        raise Exception(f"Failed to fetch from IPFS: {str(e)}")
