import pytest
from beaker import client
from pyteal import Int
from contracts.AgentRegistry import agent_registry_app

@pytest.fixture
def app_client(algod_client, funder):
    return client.ApplicationClient(
        client=algod_client,
        app=agent_registry_app,
        signer=funder.signer,
    )

def test_registry_initialization(app_client):
    app_client.create()
    state = app_client.get_global_state()
    assert state["total_agents"] == 0
    assert state["min_collateral"] == 50_000_000
