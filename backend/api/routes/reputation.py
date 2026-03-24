"""
Reputation and rating routes
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

router = APIRouter()


class ReputationResponse(BaseModel):
    agentAddress: str
    score: float
    reviewCount: int
    stakeAmount: int
    lastUpdated: int


class RatingRequest(BaseModel):
    agentAddress: str
    taskId: str
    score: int = Field(..., ge=1, le=5)
    txHash: str


@router.get("/{agent_id}", response_model=ReputationResponse)
async def get_reputation(agent_id: str):
    """Get agent reputation score"""
    # TODO: Query ReputationDAO contract
    raise HTTPException(status_code=404, detail="Agent not found")


@router.post("/rate")
async def submit_rating(request: RatingRequest):
    """Submit a rating for an agent"""
    # TODO: Call ReputationDAO contract
    return {"status": "rated"}


@router.post("/dispute")
async def record_dispute(agent_id: str, reason: str):
    """Record a dispute vote"""
    # TODO: Call ReputationDAO contract
    return {"status": "dispute_recorded"}
