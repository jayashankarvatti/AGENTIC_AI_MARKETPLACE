"""
Base class for all AI agents
"""

from abc import ABC, abstractmethod
from pydantic import BaseModel
from typing import Dict, Any
import time


class TaskOutput(BaseModel):
    """Output from task execution"""
    result: str
    ipfs_cid: str
    execution_time_ms: float
    metadata: Dict[str, Any] = {}


class BaseAgent(ABC):
    """Abstract base class for all AI agents"""

    def __init__(self, agent_address: str, name: str, service_type: str, price_microalgos: int):
        self.agent_address = agent_address
        self.name = name
        self.service_type = service_type
        self.price_microalgos = price_microalgos

    @abstractmethod
    async def execute(self, task_spec: Dict[str, Any]) -> TaskOutput:
        """
        Execute the AI task with given specification.
        Must be implemented by subclasses.
        """
        pass

    async def sign_output(self, output_hash: str, private_key: str) -> str:
        """
        Sign the output hash with agent's private key.
        """
        # TODO: Implement signing logic
        pass

    async def validate_input(self, task_spec: Dict[str, Any]) -> bool:
        """
        Validate task specification format.
        """
        return True
