"""
Main executor to pick and run appropriate agent
"""

import logging
from data_analyst.agent import DataOracleAgent
from content_gen.agent import ContentForgeAgent
from code_reviewer.agent import CodeSentinelAgent
from researcher.agent import ResearchBotAgent

logger = logging.getLogger(__name__)

# Agent registry
AGENT_REGISTRY = {
    "data_analysis": DataOracleAgent,
    "content_generation": ContentForgeAgent,
    "code_review": CodeSentinelAgent,
    "research": ResearchBotAgent,
}


async def execute_task(service_type: str, task_spec: dict, agent_address: str, agent_name: str) -> dict:
    """
    Main entry point to execute a task with the appropriate agent.
    """
    try:
        logger.info(f"Executing task for service type: {service_type}")

        # Get agent class
        agent_class = AGENT_REGISTRY.get(service_type)
        if not agent_class:
            raise ValueError(f"Unknown service type: {service_type}")

        # Instantiate agent
        agent = agent_class(
            agent_address=agent_address,
            name=agent_name,
            service_type=service_type,
            price_microalgos=0,  # Would be set from contract
        )

        # Execute task
        output = await agent.execute(task_spec)

        logger.info(f"Task executed successfully in {output.execution_time_ms}ms")

        return {
            "status": "success",
            "output": output.dict(),
        }

    except Exception as e:
        logger.error(f"Task execution failed: {str(e)}")
        return {
            "status": "failed",
            "error": str(e),
        }
