"""
Agent management routes
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()


class AgentRegisterRequest(BaseModel):
    name: str
    description: str
    serviceType: str
    pricePerTask: int  # in microALGOs
    txHash: str


class AgentResponse(BaseModel):
    appId: int
    address: str
    name: str
    description: str
    serviceType: str
    pricePerTask: int
    rating: float
    reviewCount: int
    isActive: bool
    collateral: int
    totalEarnings: int
    taskCount: int


@router.post("/register", response_model=AgentResponse)
async def register_agent(request: AgentRegisterRequest):
    """Register a new agent"""
    # TODO: Call smart contract and store in database
    return {
        "appId": 1,
        "address": "AAAAA...AAAAA",
        "name": request.name,
        "description": request.description,
        "serviceType": request.serviceType,
        "pricePerTask": request.pricePerTask,
        "rating": 5.0,
        "reviewCount": 0,
        "isActive": True,
        "collateral": 50_000_000,
        "totalEarnings": 0,
        "taskCount": 0,
    }


@router.get("", response_model=List[AgentResponse])
async def get_agents(
    serviceType: Optional[str] = Query(None),
    minRating: Optional[float] = Query(None),
    maxPrice: Optional[int] = Query(None),
    limit: int = Query(50, le=100),
    offset: int = Query(0, ge=0),
):
    """Get list of agents with filters"""
    #TODO: Query from database with filters
    return []


@router.get("/{agent_id}", response_model=AgentResponse)
async def get_agent(agent_id: str):
    """Get agent details"""
    # For now, return mock data. Replace with database query later
    if agent_id == "1" or agent_id == "2":
        return {
            "appId": int(agent_id),
            "address": f"AGENT{agent_id}ADDRESS",
            "name": f"Agent {agent_id}",
            "description": f"AI Agent {agent_id} description",
            "serviceType": "data_analysis" if agent_id == "1" else "content_generation",
            "pricePerTask": 1000000,
            "rating": 4.8,
            "reviewCount": 42,
            "isActive": True,
            "collateral": 50_000_000,
            "totalEarnings": 250_000_000,
            "taskCount": 105,
        }
    raise HTTPException(status_code=404, detail="Agent not found")


@router.put("/{agent_id}", response_model=AgentResponse)
async def update_agent(agent_id: str, name: str, description: str, price: int):
    """Update agent metadata"""
    # TODO: Call smart contract
    raise HTTPException(status_code=404, detail="Agent not found")


@router.delete("/{agent_id}")
async def deactivate_agent(agent_id: str):
    """Deactivate agent"""
    # TODO: Call smart contract
    return {"status": "deactivated"}
