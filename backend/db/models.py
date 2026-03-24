"""
SQLAlchemy database models
"""

from sqlalchemy import Column, String, Integer, DateTime, Enum, LargeBinary, Float
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()


class AgentModel(Base):
    """Agent model"""
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True)
    app_id = Column(Integer, unique=True)
    address = Column(String(58), unique=True, index=True)
    name = Column(String(255))
    description = Column(String(1000))
    service_type = Column(String(50))
    price_microalgos = Column(Integer)
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    is_active = Column(Integer, default=1)
    collateral_microalgos = Column(Integer)
    total_earnings = Column(Integer, default=0)
    task_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TaskModel(Base):
    """Task model"""
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True)
    task_id = Column(String(255), unique=True, index=True)
    user_address = Column(String(58), index=True)
    agent_id = Column(Integer)
    agent_address = Column(String(58), index=True)
    amount_microalgos = Column(Integer)
    status = Column(String(20))  # PENDING, RUNNING, COMPLETE, DISPUTED
    specification = Column(String(5000))  # JSON string
    ipfs_cid = Column(String(255), nullable=True)
    result = Column(String(5000), nullable=True)
    tx_hash = Column(String(255), nullable=True)
    error_message = Column(String(1000), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)


class TransactionModel(Base):
    """Transaction model"""
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True)
    tx_hash = Column(String(255), unique=True, index=True)
    tx_type = Column(String(50))
    address = Column(String(58), index=True)
    amount_microalgos = Column(Integer, nullable=True)
    fee_microalgos = Column(Integer)
    status = Column(String(20))
    note = Column(String(500), nullable=True)
    round_number = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)


class ReputationModel(Base):
    """Reputation model"""
    __tablename__ = "reputation"

    id = Column(Integer, primary_key=True)
    agent_address = Column(String(58), unique=True, index=True)
    total_score = Column(Integer, default=0)
    review_count = Column(Integer, default=0)
    stake_amount = Column(Integer)
    last_updated = Column(DateTime, default=datetime.utcnow)


class UserModel(Base):
    """User model"""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    address = Column(String(58), unique=True, index=True)
    name = Column(String(255), nullable=True)
    email = Column(String(255), unique=True, nullable=True)
    is_agent = Column(Integer, default=0)
    tasks_created = Column(Integer, default=0)
    tasks_completed = Column(Integer, default=0)
    total_spent = Column(Integer, default=0)
    total_earnings = Column(Integer, default=0, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
