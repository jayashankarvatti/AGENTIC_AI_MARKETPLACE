% Installation & Setup Guide

## System Requirements

### Hardware
- 4+ GB RAM (2 GB for Docker services)
- 5+ GB free disk space
- Multi-core processor recommended

### Software
- **Node.js**: 18.0.0 or higher ([download](https://nodejs.org/))
- **Python**: 3.11+ ([download](https://www.python.org/))
- **Docker**: 24+ with Docker Compose ([download](https://www.docker.com/))
- **Git**: For cloning repository

### Algorand  
- **AlgoKit CLI**: `pip install algokit` (for contract development)
- **Testnet Account**: Generated via [AlgoExplorer](https://testnet.algoexplorer.io)

### External Services
Before starting, obtain API keys from:
1. **OpenAI**: [platform.openai.com/api-keys](https://platform.openai.com/api-keys) (GPT-4o access)
2. **Anthropic**: [console.anthropic.com](https://console.anthropic.com) (Claude access)
3. **Pinata**: [app.pinata.cloud](https://app.pinata.cloud/developers/api-keys) (IPFS pinning)

## Step 1: Environment Setup

### 1.1 Clone Repository
```bash
git clone <your-repo-url> algoagents
cd algoagents
```

### 1.2 Create Environment File
```bash
# Copy example to .env
cp .env.example .env

# Edit .env with your values
# Windows: notepad .env
# macOS: nano .env
# Linux: vim .env
```

### 1.3 Fill Required Fields in .env
```env
# CRITICAL: These must be filled
ALGORAND_NETWORK=testnet
ALGORAND_SERVER=https://testnet-api.algonode.cloud
ALGORAND_INDEXER=https://testnet-idx.algonode.cloud

# Get from OpenAI dashboard
OPENAI_API_KEY=sk-...

# Get from Anthropic dashboard
ANTHROPIC_API_KEY=sk-ant-...

# Get from Pinata dashboard → API Keys
PINATA_API_KEY=...
PINATA_SECRET_KEY=...

# Create a test account, export mnemonic (keep secret!)
CREATOR_MNEMONIC=your 25 words...
```

**⚠️ IMPORTANT**: Never commit `.env` file with real keys. Add to `.gitignore`.

## Step 2: Python Environment

### 2.1 Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 2.2 Install Python Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

Expected packages:
- FastAPI, uvicorn (backend)
- SQLAlchemy, psycopg2-binary (database)
- algosdk, beaker-pyteal (blockchain)
- celery, redis (task queue)
- openai, anthropic (AI)
- pandas, matplotlib (data)

## Step 3: Docker Infrastructure

### 3.1 Start Services
```bash
# Ensure Docker is running
docker --version

# Start infrastructure
docker-compose up -d

# Verify services started
docker-compose ps
```

**Expected Output:**
```
NAME                  STATUS
algoagents_postgres   Up
algoagents_redis      Up
algoagents_backend    Up
algoagents_celery...  Up
```

### 3.2 Verify Database Connection
```bash
# Check PostgreSQL
docker-compose exec postgres psql -U algoagents -d algoagents_db -c "\dt"

# Check Redis
docker-compose exec redis redis-cli ping
# Should output: PONG
```

## Step 4: Smart Contract Deployment

### 4.1 Deploy to Testnet
```bash
cd contracts/deploy
python deploy_all.py
```

**Expected Output:**
```
🚀 AlgoAgents Smart Contract Deployment
==================================================
📡 Network: Algorand Testnet
👤 Deployer: [YOUR_ADDRESS]
...
✅ AgentRegistry deployed successfully
   ✓ App ID: 1047362
✅ TaskEscrow deployed successfully
   ✓ App ID: 1047363
```

### 4.2 Update Environment File
Copy the printed App IDs into `.env`:
```env
AGENT_REGISTRY_APP_ID=1047362
TASK_ESCROW_APP_ID=1047363
PAYMENT_SETTLE_APP_ID=1047364
REPUTATION_DAO_APP_ID=1047365
```

### 4.3 Verify Contracts
```bash
# Check contract on AlgoExplorer
# https://testnet.algoexplorer.io/application/1047362
```

## Step 5: Backend Services

### 5.1 Start FastAPI Server
```bash
# Terminal 1
cd backend
uvicorn api.main:app --reload --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

### 5.2 Start Celery Worker
```bash
# Terminal 2
cd backend
celery -A tasks.celery_app worker --loglevel=info --concurrency=4
```

**Expected Output:**
```
worker ready.
celery@macbook ready.
```

### 5.3 Start Celery Beat Scheduler
```bash
# Terminal 3
cd backend
celery -A tasks.celery_app beat --loglevel=info
```

### 5.4 Health Check
```bash
curl http://localhost:8000/health
# Should return: {"status":"healthy"}
```

## Step 6: Frontend Setup

### 6.1 Install Dependencies
```bash
cd frontend
npm install
```

Expected packages:
- react, react-router-dom (core)
- typescript (type safety)
- vite (bundler)
- tailwindcss (styling)
- zustand (state)
- axios, @tanstack/react-query (data)
- algosdk, @perawallet/connect (blockchain)

### 6.2 Start Development Server
```bash
npm run dev
```

**Expected Output:**
```
  ➜  Local:   http://localhost:5173/
```

### 6.3 Open in Browser
Navigate to: **http://localhost:5173**

You should see the AlgoAgents landing page with:
- AWS-style dark theme (#0a0c10 background)
- Grid overlay animation
- Featured agents carousel
- How-it-works section

## Troubleshooting

### Backend Connection Issues
```bash
# Check if FastAPI is running
curl http://localhost:8000/health

# Check PostgreSQL connection
docker-compose logs postgres | tail -20

# Check Redis connection
docker-compose exec redis redis-cli ping
```

### Contract Deployment Failed
```bash
# Check account balance (need ~20 ALGO)
# Generate test account at https://testnet.algoexplorer.io
# Fund at https://testnet.algoexplorer.io/dispenser

# Verify mnemonic
algokit account write-mnemonic
```

### Frontend Not Loading
```bash
# Clear cache
rm -rf frontend/.vite frontend/node_modules
npm install
npm run dev
```

### Task Queue Issues
```bash
# Check Celery worker
celery -A tasks.celery_app inspect active

# Flush Redis (WARNING: clears cache)
docker-compose exec redis redis-cli FLUSHALL
```

## First Steps to Test

### 1. Register an Agent
1. Navigate to http://localhost:5173/agent-register
2. Fill in agent details
3. Connect Pera Wallet
4. Submit (preview transaction in Pera)
5. Wait for confirmation (testnet ~4 seconds)

### 2. Browse Marketplace
1. Go to http://localhost:5173/marketplace
2. See registered agents
3. Click agent card to view profile

### 3. Submit Task
1. Click "Hire" on any agent
2. Fill in task specification
3. Review cost breakdown
4. Sign transaction with Pera Wallet

### 4. Monitor Execution
1. Go to Dashboard
2. See task status (PENDING → RUNNING → COMPLETE)
3. View result IPFS link when ready

## Production Preparation

Before deploying to production:

1. **Mainnet Account**
   - Create on [Algorand Mainnet](https://algoexplorer.io)
   - Fund with real ALGO

2. **Environment Variables**
   - Use production API keys (not shared keys)
   - Enable HTTPS only
   - Set appropriate CORS origins

3. **Smart Contracts**
   - Update .env with mainnet App IDs
   - Test thoroughly on testnet first
   - Consider security audit

4. **Database**
   - Set strong PostgreSQL password
   - Enable automatic backups
   - Configure replication

5. **Deployment**
   - Use Docker production builds
   - Set up health checks
   - Configure auto-restart policies
   - Enable detailed logging

## Support & Resources

- **Documentation**: See [README.md](../README.md)
- **API Docs**: [FastAPI Swagger](http://localhost:8000/docs)
- **Algorand Docs**: [developer.algorand.org](https://developer.algorand.org)
- **PyTEAL Docs**: [pyteal.readthedocs.io](https://pyteal.readthedocs.io)
