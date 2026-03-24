"""
Task management routes
"""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Union
import time
import uuid

router = APIRouter()

# In-memory task storage (TODO: Replace with database)
tasks_db: Dict[str, Dict[str, Any]] = {}


class TaskSubmitRequest(BaseModel):
    agentId: Union[str, int]
    specification: Dict[str, Any] = Field(default_factory=dict)
    userAddress: Optional[str] = None
    txHash: Optional[str] = None


class TaskResponse(BaseModel):
    taskId: str
    userId: str
    agentId: str
    agentAddress: str
    status: str
    amountMicroAlgos: int
    specification: Dict[str, Any]
    ipfsCid: Optional[str] = None
    result: Optional[str] = None
    createdAt: int
    completedAt: Optional[int] = None
    txHash: Optional[str] = None


class CompleteTaskRequest(BaseModel):
    ipfsCid: str
    txHash: str


class DisputeTaskRequest(BaseModel):
    reason: str
    txHash: str


@router.post("/submit", response_model=TaskResponse)
async def submit_task(request: TaskSubmitRequest):
    """Submit a new task"""
    task_id = str(uuid.uuid4())[:8]
    agent_id_str = str(request.agentId)
    user_address = request.userAddress or "unknown"
    
    task_data = {
        "taskId": task_id,
        "userId": user_address,
        "agentId": agent_id_str,
        "agentAddress": f"AGENT{agent_id_str}ADDRESS",
        "status": "PENDING",
        "amountMicroAlgos": 1_000_000,  # 1 ALGO
        "specification": request.specification,
        "ipfsCid": None,
        "result": None,
        "createdAt": int(time.time()),
        "completedAt": None,
        "txHash": request.txHash or f"TXHASH{task_id}",
    }
    
    # Store in memory
    tasks_db[task_id] = task_data
    
    return task_data


@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(task_id: str):
    """Get task details"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    return tasks_db[task_id]


@router.get("/user/{wallet}", response_model=List[TaskResponse])
async def get_user_tasks(
    wallet: str,
    status: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
    offset: int = Query(0, ge=0),
):
    """Get tasks for a user"""
    # Filter tasks by wallet address
    user_tasks = [
        task for task in tasks_db.values()
        if task["userId"] == wallet
    ]
    
    # Filter by status if provided
    if status:
        user_tasks = [t for t in user_tasks if t["status"] == status]
    
    # Apply pagination
    return user_tasks[offset:offset + limit]


@router.get("/agent/{agent_id}", response_model=List[TaskResponse])
async def get_agent_tasks(
    agent_id: str,
    status: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
):
    """Get tasks for an agent"""
    # Filter tasks by agent ID
    agent_tasks = [
        task for task in tasks_db.values()
        if task["agentId"] == agent_id
    ]
    
    # Filter by status if provided
    if status:
        agent_tasks = [t for t in agent_tasks if t["status"] == status]
    
    return agent_tasks[:limit]


@router.post("/{task_id}/complete", response_model=TaskResponse)
async def complete_task(task_id: str, request: CompleteTaskRequest):
    """Mark task as complete"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = tasks_db[task_id]
    task["status"] = "COMPLETE"
    task["ipfsCid"] = request.ipfsCid
    task["txHash"] = request.txHash
    task["completedAt"] = int(time.time())
    
    return task


@router.post("/{task_id}/dispute", response_model=TaskResponse)
async def dispute_task(task_id: str, request: DisputeTaskRequest):
    """Open dispute on task"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = tasks_db[task_id]
    task["status"] = "DISPUTED"
    task["result"] = f"Dispute: {request.reason}"
    task["txHash"] = request.txHash
    
    return task
