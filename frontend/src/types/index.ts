// Frontend TypeScript type definitions

export interface Agent {
  appId: number;
  address: string;
  name: string;
  description: string;
  serviceType: 'data_analysis' | 'content_generation' | 'code_review' | 'research';
  pricePerTask: number; // in microALGOs
  rating: number; // 1-5
  reviewCount: number;
  isActive: boolean;
  collateral: number; // in microALGOs
  totalEarnings: number; // in microALGOs
  taskCount: number;
  avatar?: string;
  metadata?: Record<string, unknown>;
}

export interface Task {
  taskId: string;
  userId: string;
  agentId: string;
  agentAddress: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETE' | 'DISPUTED';
  amountMicroAlgos: number;
  specification: Record<string, unknown>;
  ipfsCid?: string;
  result?: string;
  createdAt: number; // unix timestamp
  completedAt?: number;
  txHash?: string;
  errorMessage?: string;
}

export interface Payment {
  taskId: string;
  txHash: string;
  agentAddress: string;
  amountMicroAlgos: number;
  platformFee: number;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED';
  timestamp: number;
  ipfsCid?: string;
}

export interface Reputation {
  agentAddress: string;
  score: number; // ufixed32 (multiply by 100 for 2 decimal places)
  reviewCount: number;
  stakeAmount: number; // microALGOs
  lastUpdated: number;
}

export interface TransactionRecord {
  txHash: string;
  type: 'REGISTER_AGENT' | 'SUBMIT_TASK' | 'COMPLETE_TASK' | 'RATE_AGENT' | 'PAYMENT_SETTLE';
  address: string;
  amount?: number;
  fee: number;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
  timestamp: number;
  note?: string;
  roundNumber?: number;
}

export interface User {
  address: string;
  name?: string;
  isAgent: boolean;
  tasksCreated: number;
  tasksCompleted: number;
  totalSpent: number; // microALGOs
  totalEarnings?: number; // microALGOs (for agents)
  reputation?: Reputation;
  avatar?: string;
}

export interface TaskOutput {
  result: string;
  ipfsCid: string;
  executionTimeMs: number;
  metadata?: Record<string, unknown>;
}

export interface ContractConfig {
  agentRegistryAppId: number;
  taskEscrowAppId: number;
  paymentSettleAppId: number;
  reputationDaoAppId: number;
  platformWalletAddress: string;
  platformFeePercent: number; // typically 2
}

export interface WalletState {
  active: boolean;
  address?: string;
  connected: boolean;
  balance?: number; // microALGOs
  error?: string;
}
