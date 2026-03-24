import pytest
from beaker import client
from contracts.TaskEscrow import task_escrow_app

@pytest.fixture
def app_client(algod_client, funder):
    return client.ApplicationClient(
        client=algod_client,
        app=task_escrow_app,
        signer=funder.signer,
    )

def test_escrow_initialization(app_client):
    app_client.create()
    state = app_client.get_global_state()
    assert state["task_counter"] == 0
    assert state["total_escrowed"] == 0
    assert state["platform_fee_bps"] == 200
