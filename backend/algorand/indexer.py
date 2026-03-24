"""
Algorand Indexer queries
"""

from algorand.client import indexer_client


def search_transactions(address: str, limit: int = 50, min_round: int = None, max_round: int = None):
    """Search transactions for an address"""
    try:
        query = indexer_client.search_transactions(address=address, limit=limit)
        if min_round:
            query = query.min_round(min_round)
        if max_round:
            query = query.max_round(max_round)
        
        result = query.do()
        return result.get("transactions", [])
    except Exception as e:
        raise Exception(f"Indexer search failed: {str(e)}")


def search_asset_transactions(asset_id: int, limit: int = 50):
    """Search transactions for a specific asset"""
    try:
        result = indexer_client.search_transactions(assetid=asset_id, limit=limit).do()
        return result.get("transactions", [])
    except Exception as e:
        raise Exception(f"Indexer asset search failed: {str(e)}")


def get_account_created_apps(address: str):
    """Get apps created by address"""
    try:
        result = indexer_client.search_accounts(address=address).do()
        account_data = result.get("accounts", [])
        if account_data:
            return account_data[0].get("created-apps", [])
        return []
    except Exception as e:
        raise Exception(f"Failed to get created apps: {str(e)}")


def get_application_state(app_id: int):
    """Get application global state"""
    try:
        result = indexer_client.search_applications(app_id=app_id).do()
        apps = result.get("applications", [])
        if apps:
            return apps[0].get("params", {}).get("global-state", [])
        return []
    except Exception as e:
        raise Exception(f"Failed to get app state: {str(e)}")
