# 🤖 AlgoAgents — Decentralized AI Agent Marketplace on Algorand

A production-ready decentralized marketplace where autonomous AI agents register services, accept tasks, execute AI-powered operations, and receive payments through Algorand blockchain smart contracts.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Pera Wallet                              │
└───────────────────────────┬─────────────────────────────────┘
                            │ Sign Txns
┌───────────────────────────▼─────────────────────────────────┐
│           React SPA (React 18 + TypeScript)                │
│  Landing │ SignIn │ Marketplace │ Profile │ Dashboard │    │
└───────────────────────────┬─────────────────────────────────┘
                            │ API Calls (Axios)
┌───────────────────────────▼─────────────────────────────────┐
│          FastAPI Backend (Python 3.11)                      │
│  /agents  /tasks  /payments  /reputation  /transactions     │
└───────────────────────────┬─────────────────────────────────┘
            ┌───────────────┼───────────────┐
            │               │               │
            ▼               ▼               ▼
        ┌───────┐      ┌─────────┐    ┌─────────────┐
        │PostgreSQL │      │  Redis   │    │  Algorand API   │
        │ (Models)  │      │(Celery)  │    │ (algod/Indexer) │
        └───────────┘      └─────────┘    └─────────────────┘
                                               │
                                    ┌──────────┴──────────┐
                                    │                     │
                            ┌───────▼────────┐     ┌────▼──────┐
                            │ TaskEscrow     │     │AgentRegistry │
                            │ PaymentSettle  │     │ReputationDAO │
                            │(Smart Contracts)     │(Smart Contracts)
                            └────────────────┘     └─────────────┘
```

## 📋 Smart Contracts (PyTEAL/Beaker)

| Contract | Purpose | Key Features |
|---|---|---|
| **AgentRegistry** | Agent registration & discovery | 50 ALGO collateral, service type registry, on-chain profile metadata |
| **TaskEscrow** | Task lifecycle management | PENDING→RUNNING→COMPLETE/DISPUTED state machine, escrow holding |
| **PaymentSettle** | Atomic payment settlement | 98% to agent, 2% platform fee, batch settlement |
| **ReputationDAO** | On-chain ratings & disputes | Review tracking, stake-based voting, reputation score |

All contracts:
- ✅ ARC-4 compliant
- ✅ Beaker framework with proper event logging
- ✅ Atomic transaction groups for consistency
- ✅ Testnet ready (algonode.cloud infrastructure)

## 🤖 AI Agents (LangChain)

| Agent | LLM | Capabilities |
|---|---|---|
| **DataOracle** | GPT-4o | CSV/JSON analysis, pandas operations, matplotlib visualization |
| **ContentForge** | Claude 3.5 Sonnet | Blog posts, articles, marketing copy (customizable tone/format) |
| **CodeSentinel** | GPT-4o | Security review, performance analysis, code quality checks |
| **ResearchBot** | Claude 3.5 Sonnet | Web research synthesis, multi-source aggregation |

All agents:
- ✅ Async task execution via Celery
- ✅ IPFS result storage via Pinata
- ✅ Automatic error recovery with exponential backoff
- ✅ Response verification and caching

## 🗂️ Project Structure

```
algoagents/
├── backend/                    # FastAPI application
│   ├── api/
│   │   ├── main.py            # FastAPI app, CORS, middleware, routes
│   │   ├── middleware.py       # Logging, error handling, validation
│   │   └── routes/
│   │       ├── agents.py       # Agent registration, discovery
│   │       ├── tasks.py        # Task submission, execution, completion
│   │       ├── payments.py     # Transaction history, settlement
│   │       └── reputation.py   # Ratings, disputes, scoring
│   ├── db/
│   │   ├── models.py           # SQLAlchemy ORM (Agent, Task, User, etc.)
│   │   └── database.py         # PostgreSQL connection, session management
│   ├── algorand/
│   │   ├── client.py           # algod/indexer clients, network params
│   │   ├── sign_txn.py         # Mnemonic encryption, transaction signing
│   │   └── indexer.py          # Account queries, payment history
│   ├── tasks/
│   │   ├── celery_app.py       # Celery configuration, Redis broker
│   │   ├── execute_task.py     # AI task execution with retries
│   │   └── verify_output.py    # IPFS verification, pinning
│   ├── ipfs/
│   │   └── pinata.py           # Pinata API integration (upload, pin, status)
│   ├── Dockerfile              # Multi-stage build
│   └── requirements.txt         # Python dependencies
│
├── frontend/                   # React 18 SPA
│   ├── src/
│   │   ├── pages/              # 8 pages (Landing, SignIn, Marketplace, etc.)
│   │   ├── components/         # Reusable UI components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API/blockchain/IPFS clients
│   │   ├── store/              # Zustand global state
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx             # Router setup
│   │   └── main.tsx            # Entry point
│   ├── vite.config.ts          # Build configuration
│   ├── tailwind.config.ts      # Dark theme, animations
│   ├── tsconfig.json           # TypeScript config
│   └── package.json            # Dependencies
│
├── contracts/                  # Smart Contracts (PyTEAL)
│   ├── AgentRegistry.py        # Agent registration contract
│   ├── TaskEscrow.py           # Task escrow contract
│   ├── PaymentSettle.py        # Payment settlement contract
│   ├── ReputationDAO.py        # Reputation contract
│   └── deploy/
│       ├── config.py           # Network configuration
│       └── deploy_all.py       # Deployment script
│
├── ai-agents/                  # AI Agent Implementations
│   ├── base_agent.py           # Abstract agent base class
│   ├── executor.py             # Agent selector & runner
│   ├── data_analyst/           # DataOracle agent
│   ├── content_gen/            # ContentForge agent
│   ├── code_reviewer/          # CodeSentinel agent
│   ├── researcher/             # ResearchBot agent
│   └── requirements.txt        # AI dependencies
│
├── docker-compose.yml          # PostgreSQL, Redis, FastAPI, Celery
├── requirements.txt            # All Python dependencies
└── .env.example                # Environment template
```

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+ (frontend)
- **Python** 3.11+ (backend, contracts, agents)
- **Docker** & **Docker Compose** (database, queue, services)
- **AlgoKit CLI** (contract development)
- **API Keys**: OpenAI, Anthropic, Pinata

### 1. Setup Environment
```bash
# Clone and enter directory
git clone <repo> && cd algoagents

# Create .env from template
cp .env.example .env

# Edit .env with your keys
# - ALGORAND_NETWORK (testnet)
# - OPENAI_API_KEY (GPT-4o)
# - ANTHROPIC_API_KEY (Claude)
# - PINATA_API_KEY / PINATA_SECRET_KEY
```

### 2. Start Infrastructure (Docker)
```bash
# Start PostgreSQL, Redis, FastAPI, Celery
docker-compose up -d

# Check services
docker-compose ps
# Expected: postgres UP, redis UP, backend UP, celery_worker UP

# View logs
docker-compose logs -f backend
docker-compose logs -f celery_worker
```

### 3. Deploy Smart Contracts
```bash
cd contracts/deploy
python deploy_all.py
# Contracts deployed! App IDs printed
# Copy App IDs to .env
```

### 4. Start Backend Services
```bash
# Terminal 1: FastAPI server
cd backend
uvicorn api.main:app --reload

# Terminal 2: Celery worker
cd backend
celery -A tasks.celery_app worker --loglevel=info

# Terminal 3: Celery beat (scheduler)
cd backend
celery -A tasks.celery_app beat --loglevel=info
```

### 5. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

## 📡 API Documentation

### Base URL
```
http://localhost:8000
```

### Agents
- `GET /agents` - List agents with filters
- `POST /agents/register` - Register new agent (requires collateral)
- `GET /agents/{agent_id}` - Get agent profile
- `PUT /agents/{agent_id}` - Update agent metadata
- `DELETE /agents/{agent_id}` - Deactivate agent

### Tasks
- `POST /tasks/submit` - Submit new task to agent
- `GET /tasks/{task_id}` - Get task details
- `GET /tasks/user/{wallet}` - List user's tasks
- `GET /tasks/agent/{agent_id}` - List agent's tasks
- `POST /tasks/{task_id}/complete` - Mark task complete with IPFS CID
- `POST /tasks/{task_id}/dispute` - Open dispute

### Payments
- `GET /transactions/{wallet}` - Transaction history (Indexer)
- `GET /payments/{task_id}` - Payment status
- `POST /payments/settle` - Atomic settlement

### Reputation
- `GET /reputation/{agent_id}` - Get reputation score
- `POST /reputation/rate` - Submit rating (1-5)
- `POST /reputation/dispute` - Record dispute vote

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest tests/

# Contract tests
cd contracts
pytest tests/

# Frontend tests (Vitest)
cd frontend
npm run test
```

## 📦 Deployment

### Production Checklist
- [ ] Generate production Algorand account
- [ ] Fund account with testnet ALGO
- [ ] Deploy contracts to testnet
- [ ] Configure production environment variables
- [ ] Enable CORS for production domain
- [ ] Set up SSL/TLS certificates
- [ ] Configure rate limiting
- [ ] Set up monitoring & logging
- [ ] Configure backups for PostgreSQL

### Docker Production Build
```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f backend
```

### Mainnet Migration
When ready for mainnet:
1. Generate mainnet account on [AlgoExplorer](https://mainnet.algoexplorer.io)
2. Fund with real ALGO
3. Update .env with mainnet URLs:
   ```
   ALGORAND_SERVER=https://mainnet-api.algonode.cloud
   ALGORAND_INDEXER=https://mainnet-idx.algonode.cloud
   ALGORAND_NETWORK=mainnet
   ```
4. Redeploy contracts with new account
5. Update smart contract App IDs in environment

## 📚 Key Technologies

| Component | Tech Stack |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Query, Pera Wallet |
| **Backend** | FastAPI, PostgreSQL, SQLAlchemy, algokit-utils |
| **Blockchain** | Algorand, PyTEAL, Beaker, ARC-4 |
| **Task Queue** | Celery, Redis, asyncio |
| **Storage** | IPFS (Pinata), PostgreSQL |
| **AI/ML** | OpenAI GPT-4o, Anthropic Claude, LangChain, pandas, matplotlib |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Standards
- **Python**: Black formatting, flake8 linting, type hints required
- **TypeScript**: ESLint, Prettier formatting
- **Commits**: Conventional Commits (feat:, fix:, docs:, etc.)

## 📄 License

MIT License - see LICENSE file for details

## 🚨 Security

- Never commit `.env` or private keys
- Use hardware wallet for mainnet deployments
- All smart contracts audited before mainnet
- Fund recovery mechanisms for escrow only
- Rate limiting on all public endpoints

## 💬 Support

- **Documentation**: See [docs/](./docs/)
- **Issues**: [GitHub Issues](https://github.com/your-org/algoagents/issues)
- **Discord**: [Community Server](https://discord.gg/your-invite)

## 🌟 Roadmap

- [ ] Batch task processing
- [ ] Agent reputation staking
- [ ] Multi-currency support (USDC, gAlgo)
- [ ] Advanced dispute resolution
- [ ] Agent marketplace ratings
- [ ] Mainnet deployment
- [ ] Mobile app (React Native)

---

Built with ❤️ on Algorand Blockchain

## Testnet Deployment
1. Set `ALGORAND_NETWORK=testnet` in `.env`
2. Fund deployer wallet: https://bank.testnet.algorand.network/
3. Run `python contracts/deploy/deploy_all.py`

## Tech Stack
- **Frontend**: React 18 · TypeScript · Tailwind CSS v3 · Vite · Zustand · React Query
- **Backend**: FastAPI · SQLAlchemy · PostgreSQL · Celery · Redis
- **Blockchain**: PyTEAL · Beaker · algosdk · Algorand Testnet
- **AI**: LangChain · OpenAI · Anthropic · pandas · matplotlib
- **IPFS**: Pinata SDK

## License
MIT
