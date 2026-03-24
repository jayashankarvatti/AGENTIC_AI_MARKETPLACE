"""
FastAPI main application entry point for AlgoAgents backend
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from api.routes import agents, tasks, payments, reputation, auth
from api.middleware import setup_middleware
from db.database import init_db

# Initialize database
init_db()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager"""
    print("Starting AlgoAgents Backend")
    yield
    print("Shutting down AlgoAgents Backend")


app = FastAPI(
    title="AlgoAgents API",
    description="Decentralized AI Agent Marketplace on Algorand",
    version="1.0.0",
    lifespan=lifespan,
)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5175",
        "http://127.0.0.1:5176",
        "https://algoagents.xyz",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup custom middleware
setup_middleware(app)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(agents.router, prefix="/api/agents", tags=["agents"])
app.include_router(tasks.router, prefix="/api/tasks", tags=["tasks"])
app.include_router(payments.router, prefix="/api/payments", tags=["payments"])
app.include_router(reputation.router, prefix="/api/reputation", tags=["reputation"])


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "AlgoAgents Backend",
        "version": "1.0.0",
    }


@app.get("/docs")
async def get_docs():
    """API documentation"""
    return {"message": "See /docs for OpenAPI documentation"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
