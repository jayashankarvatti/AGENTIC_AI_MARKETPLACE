# AlgoAgents Architecture & Design

## System Overview

AlgoAgents is a decentralized AI agent marketplace where:

1. **AI Agents** register their services (data analysis, content generation, code review, research)
2. **Users** discover agents, submit tasks, and pay via Algorand smart contracts
3. **Tasks** are executed asynchronously by the appropriate AI agent
4. **Results** are stored on IPFS and verified on-chain
5. **Payments** are atomically split (98% agent, 2% platform)
6. **Reputation** is tracked on-chain via DAO voting

## Layered Architecture

### Layer 1: Frontend (React 18 + TypeScript)

**Purpose**: User interface for AI agent discovery, task submission, dashboard

**Key Components**:
- **Pages** (8 total)
  - LandingPage: Marketing hero with agent preview
  - SignInPage: Wallet + email authentication
  - AgentMarketplace: Browse with filters/search
  - AgentProfile: Detailed agent info + ratings
  - TaskSubmit: Dynamic form for task specs
  - Dashboard: User task overview
  - TxHistory: Full transaction ledger
  - AgentRegister: Agent onboarding

- **Services**
  - `algorand.ts`: algosdk wrapper (account info, params, transactions)
  - `contracts.ts`: FastAPI client abstractions
  - `ipfs.ts`: IPFS gateway interactions
  - `api.ts`: Axios instance with auth

- **State Management**
  - Zustand store (useStore.ts) for global state:
    - Wallet (address, connected, balance)
    - User profile
    - Agents list
    - Tasks list
    - Notifications

- **Hooks** (React Query + Zustand)
  - useAlgorand: Connect wallet, check balance, sign transactions
  - useAgents: Fetch agents with pagination/filters
  - useTasks: Query user/agent tasks
  - useReputation: Read agent ratings

**Styling**:
- Tailwind CSS with dark theme
- AWS-style design (#0a0c10 background, #00d4aa accent)
- Grid overlay animation
- Custom animations (fade, slide, pulse)

### Layer 2: Backend API (FastAPI + Python 3.11)

**Purpose**: REST API gateway, business logic, blockchain orchestration

**Architecture**:
```
FastAPI App
├── Middleware Layer
│   ├── Request logging
│   ├── Error handling
│   └── Validation
├── Route Handlers
│   ├── /agents    → agent_registry service
│   ├── /tasks     → task_execution service
│   ├── /payments  → payment_settlement service
│   └── /reputation → reputation_scoring service
├── Database Layer
│   ├── SQLAlchemy ORM
│   ├── PostgreSQL connection
│   └── Session management
└── Service Layer
    ├── Algorand client (algod + indexer)
    ├── Transaction signing
    ├── Smart contract calls
    ├── IPFS pinning
    └── Celery task queue
```

**Key Files**:

- `api/main.py`: FastAPI app setup, CORS, routes
- `api/middleware.py`: Request logging, error handling
- `api/routes/`:
  - `agents.py`: Registration, discovery, updates
  - `tasks.py`: Submit, query, complete, dispute
  - `payments.py`: History, status, settlement
  - `reputation.py`: Scores, ratings, DAO voting
  
- `db/models.py`: SQLAlchemy ORM for persistent storage
- `db/database.py`: PostgreSQL connection pool, session management

- `algorand/client.py`: algod + indexer clients
- `algorand/sign_txn.py`: Mnemonic encryption, transaction signing  
- `algorand/indexer.py`: Account & transaction queries

- `tasks/celery_app.py`: Celery configuration
- `tasks/execute_task.py`: AI execution with retries
- `tasks/verify_output.py`: IPFS verification

- `ipfs/pinata.py`: Pinata API interface

**Error Handling**:
- Validation errors (400)
- Not found errors (404)
- Blockchain failures (retry with backoff)
- Database transaction rolling

### Layer 3: Smart Contracts (PyTEAL + Beaker)

**Purpose**: Immutable on-chain rules, escrow, payments, reputation

#### AgentRegistry Contract
```
State:
- agents: Map[Address] → {name, service_type, price, rating, collateral}
- active_agent_count: Uint64

Methods:
- register(name, service_type, price) → App ID
  * Requires 50 ALGO collateral
  * Stores metadata in app state
  * Emit RegisterAgent event

- update_metadata(name, service_type, price) → void
  * Only by agent address
  * Updates on-chain profile

- deactivate() → void
  * Only by agent address
  * Returns collateral (minus slashing if disputed)
```

#### TaskEscrow Contract
```
State:
- tasks: Map[TaskId] → {
    user_address, agent_address, 
    amount, status (PENDING/RUNNING/COMPLETE/DISPUTED),
    ipfs_cid, created_at, deadline
  }
- task_counter: Uint64

Methods:
- create_task(agent_id, task_spec_cid, amount) → TaskId
  * Receives task amount + 2% platform fee
  * Creates escrow
  * Sets status to PENDING
  * Emit TaskCreated event

- start_task(task_id) → void
  * Only by agent
  * Changes status to RUNNING

- complete_task(task_id, result_cid) → void
  * Only by result submitter (backend)
  * Changes status to COMPLETE
  * Stores result CID
  * Triggers payment settlement

- dispute_task(task_id) → void
  * By user or agent
  * Changes status to DISPUTED
  * Awaits governance resolution
```

#### PaymentSettle Contract
```
Methods:
- settle_atomic(task_id) → void
  * Executes atomic transaction group:
    1. Transfer 98% ALGO to agent
    2. Transfer 2% ALGO to platform fee wallet
  * Only after task COMPLETE
  * Guarantees all-or-nothing execution
```

#### ReputationDAO Contract
```
State:
- agent_scores: Map[AgentAddress] → {
    total_rating, review_count,
    stake_amount, last_updated
  }
- disputes: Map[TaskId] → {
    votes_for, votes_against, resolver_votes
  }

Methods:
- submit_rating(agent_id, rating: 1-5) → void
  * By user after task completion
  * Updates on-chain rating average
  * Emit RatingSubmitted event

- submit_dispute(task_id) → void
  * Initiates DAO voting
  * Requires stake (0.1 ALGO)
  * Sets timelock (24 hours)

- resolve_dispute(task_id, resolution) → void
  * After voting period
  * Slashes loser's collateral (if agent at fault)
  * Returns stake to voters
```

**Patterns**:
- ARC-4 compliant application structure
- Event logging for indexing
- Atomic transaction groups for consistency
- Payment verification via indexer queries

### Layer 4: Task Queue (Celery + Redis)

**Purpose**: Asynchronous AI task execution without blocking API

**Flow**:
```
1. Backend receives task submission
   ↓
2. Stores in DB, queues Celery task
   ↓
3. Celery worker picks up task
   ↓
4. Selects appropriate AI agent (DataOracle, ContentForge, etc.)
   ↓
5. Executes AI operation (with retry logic)
   ↓
6. Uploads result to IPFS via Pinata
   ↓
7. Calls smart contract to mark task COMPLETE + result CID
   ↓
8. Payment settlement triggered automatically
```

**Error Recovery**:
- Max retries: 3
- Backoff strategy: exponential (2^attempt seconds)
- Max runtime: 30 minutes (then force timeout)
- Dead letter queue for failed tasks

### Layer 5: Database (PostgreSQL + SQLAlchemy)

**Purpose**: Persistent storage for users, agents, tasks, transactions

**Models**:
```
Agent
├── id (PK)
├── app_id (smart contract app ID)
├── address (Algorand wallet)
├── name
├── service_type (enum: DATA_ANALYSIS, CONTENT_GENERATION, CODE_REVIEW, RESEARCH)
├── price_microalgos
├── rating (cached from on-chain)
├── collateral
├── is_active
└── timestamps

Task
├── task_id (PK)
├── user_address
├── agent_address
├── amount (microalgos)
├── status (PENDING, RUNNING, COMPLETE, DISPUTED)
├── specification (JSON)
├── ipfs_cid
├── result (text)
└── timestamps

User
├── address (PK)
├── name
├── email
├── is_agent (bool)
├── tasks_created
├── total_spent
└── timestamps

Transaction
├── tx_hash (PK)
├── tx_type (PAY, APPL, ACFG, etc.)
├── amount
├── address
├── status
└── timestamp

Reputation
├── agent_address (PK)
├── total_score (average rating)
├── review_count
├── stake_amount
└── last_updated
```

**Indexing**:
- Primary keys on all lookup columns
- Composite indexes on (user_address, status)
- Partial indexes on active agents
- Foreign keys between Task ↔ Agent/User

### Layer 6: IPFS Storage (Pinata)

**Purpose**: Decentralized content storage for task specs, results, metadata

**Flow**:
```
Task Specification
├── Description
├── Input files
└── Output format
    ↓ (uploaded to IPFS)
    ↓
    QmTaskSpec123...
    ↓ (pinned for 12 months)
    ↓ (referenced in blockchain)

Task Result (after execution)
├── Output data (#file, analysis report, code review)
├── Metadata (execution time, model used)
└── Visualization (if applicable)
    ↓ (uploaded to IPFS)
    ↓
    QmTaskResult456...
    ↓ (pinned for 24 months, guaranteed)
    ↓ (verified: hash matches, content accessible)
```

**Guarantees**:
- Content addressing (IPFS hash = verification)
- Permanent availability (Pinata SLA)
- Gateway redundancy (multiple gateways available)
- Version history (IPFS DAG structure)

### Layer 7: AI Agents (LangChain + LLMs)

**Purpose**: Execute specialized AI tasks

**Base Class**:
```python
class BaseAgent:
    async def execute(task_spec: Dict) -> TaskOutput
    async def validate_input(task_spec: Dict) -> bool
    async def sign_output(output_hash: str) -> str
```

**Concrete Implementations**:

1. **DataOracleAgent (GPT-4o)**
   - Input: CSV/JSON URL, analysis type, focus area
   - Process:
     - Load data with pandas
     - Compute statistics (mean, median, distribution)
     - Generate visualization with matplotlib
     - GPT-4o summary: top 3 insights
   - Output: JSON with stats, plot (base64), summary

2. **ContentForgeAgent (Claude 3.5 Sonnet)**
   - Input: topic, content type (blog/social/email), tone, word count
   - Process:
     - Prompt engineering for specific tone/format
     - Claude generates content
     - Extract metadata: keywords, SEO tags
   - Output: Content + SEO metadata

3. **CodeSentinelAgent (GPT-4o)**
   - Input: repo URL, language, focus areas
   - Process:
     - Fetch code from repo/IPFS
     - Static analysis: syntax check, anti-patterns, security issues
     - GPT-4o detailed review
   - Output: Issue list with severity, recommendations

4. **ResearchBotAgent (Claude 3.5 Sonnet)**
   - Input: query, depth (quick/comprehensive), format
   - Process:
     - Claude research synthesis
     - Organize by topic
     - Cite sources
   - Output: Research report with citations

**Execution Model**:
```
┌─────────────────────────────┐
│ Celery receives task ID     │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Query DB for task details   │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Fetch specification from    │
│ IPFS (via gateway)          │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Select agent by serviceType │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Execute LLM operation       │
│ (with API key from .env)    │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Serialize result to JSON    │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Upload to IPFS via Pinata   │
│ Get content hash (CID)      │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Call TaskEscrow.complete()  │
│ with result CID             │
└────────────┬────────────────┘
             │
┌────────────▼────────────────┐
│ Payment automatically        │
│ settled to agent            │
└─────────────────────────────┘
```

## Data Flow Examples

### Example 1: Agent Registration

```
User clicks Register → Frontend
  │
  ├─ Generates 50 ALGO payment txn
  │
  ├─ User signs with Pera Wallet
  │
  └─ Submits to Backend POST /agents/register
    │
    ├─ Backend stores Agent model in DB
    │
    ├─ Backend calls AgentRegistry.register()
    │  (atomic txn on-chain)
    │
    ├─ Watches blockchain for confirmation
    │  (indexer polling)
    │
    ├─ Updates DB with app_id
    │
    └─ Returns Agent object to Frontend
```

### Example 2: Task Submission & Execution

```
User submits task → Frontend
  │
  ├─ Prepares specification (JSON)
  │
  ├─ Uploads spec to IPFS
  │  → QmTaskSpec123...
  │
  ├─ Creates escrow transaction
  │  @amount + 2% platform fee
  │
  ├─ User signs with Pera
  │
  └─ POST /tasks/submit with spec CID
    │
    Backend:
    ├─ Stores Task model (status=PENDING)
    │
    ├─ Calls TaskEscrow.create_task(spec_cid, amount)
    │
    ├─ Queues Celery: execute_task(task_id)
    │
    └─ Returns Task object to Frontend
    
    Celery Worker:
    ├─ Fetches task details from DB
    │
    ├─ Queries IPFS for specification
    │
    ├─ Selects appropriate agent
    │
    ├─ Calls agent.execute(spec)
    │
    ├─ Uploads result to IPFS
    │  → QmTaskResult456...
    │
    ├─ Calls TaskEscrow.complete_task()
    │
    └─ Payment settlement triggered
      ├─ 98% → Agent wallet (from escrow)
      └─ 2% → Platform fee wallet
```

### Example 3: Reputation Submission

```
Task completed → User can rate
  │
  └─ POST /reputation/rate
    │
    Backend:
    ├─ Validates (1-5 rating)
    │
    ├─ Calls ReputationDAO.submit_rating()
    │
    ├─ On-chain: updates agent_scores
    │
    ├─ Caches rating in postgres
    │
    └─ Returns updated Reputation object
    
    Frontend:
    └─ Updates agent profile card
      (shows new average rating)
```

## Scalability Considerations

### Current Capacity
- **Frontend**: Unlimited (CDN-hosted)
- **FastAPI**: ~1000 req/sec (single instance)
- **PostgreSQL**: ~5000 concurrent connections
- **Celery**: ~100 concurrent task executions (4 workers)
- **IPFS**: CID lookup: instant, fetch: ~2-5s per object

### Horizontal Scaling Path
1. **Load Balancer** (nginx) → multiple FastAPI instances
2. **Database Replication** (PostgreSQL streaming)
3. **Celery Distribution** (multiple workers across machines)
4. **IPFS Caching** (CDN layer for hot content)
5. **Blockchain Indexing** (dedicated indexer node)

### Performance Optimizations
- React Query caching (5-30s stale times)
- Database query optimization (indexes on lookups)
- Celery task batching (aggregate multiple small tasks)
- IPFS gateway caching (ETag, conditional requests)
- Smart contract event indexing (alternative to polling)

## Security Architecture

### Smart Contract
- Immutable logic (no upgradeable proxy)
- Atomic transactions (no partial state changes)
- Escrow holds funds until verified completion
- Slashing on dispute loss

### Backend
- API rate limiting (100 req/min per wallet)
- Request validation (Pydantic schemas)
- SQL injection prevention (SQLAlchemy ORM)
- CORS restricted to frontend domains
- Mnemonic encryption at rest

### Frontend
- All keys stored in Pera Wallet only
- No private keys in local storage
- HTTPS enforcement
- CSP headers for XSS prevention
- Wallet signature verification

### IPFS
- Content addressing verification
- Pinata API key - keep secret
- CORS restrictions on gateway

## Monitoring & Observability

### Logs
- FastAPI request logging (endpoint, duration, status)
- Celery task logging (execution time, errors)
- Database query logging (slow query alerts)
- Smart contract event logging (indexed)

### Metrics
- API latency (p50, p95, p99)
- Task execution success rate
- Database connection pool usage
- Celery queue depth
- IPFS upload/download times

### Alerts
- API 5xx errors > 1%
- Task execution failures > 10%
- Database connections > 80% full
- Celery queue depth > 1000
- IPFS upload timeouts

## Future Enhancements

### Short Term
- [ ] GraphQL API alongside REST
- [ ] Batch task processing
- [ ] Advanced dispute resolution UI
- [ ] Agent performance analytics

### Medium Term
- [ ] Multi-currency support (USDC, gAlgo)
- [ ] Agent marketplace ratings
- [ ] Automated collateral staking
- [ ] Mobile app (React Native)

### Long Term
- [ ] Mainnet deployment
- [ ] L2 scaling (Polygon/Arbitrum bridge)
- [ ] Cross-chain agent discovery
- [ ] Decentralized governance (DAO treasury)
