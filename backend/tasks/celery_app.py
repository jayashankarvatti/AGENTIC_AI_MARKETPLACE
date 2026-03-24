"""
Celery configuration and task setup
"""

import os
from celery import Celery

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "algoagents",
    broker=REDIS_URL,
    backend=REDIS_URL,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=30 * 60,  # 30 minute time limit
)

# Import tasks to register them
from tasks import execute_task, verify_ipfs_cid, update_reputation_cache

__all__ = ["celery_app", "execute_task", "verify_ipfs_cid", "update_reputation_cache"]
