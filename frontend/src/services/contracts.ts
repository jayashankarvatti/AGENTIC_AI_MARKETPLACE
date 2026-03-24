import apiClient from './api';
import type { Agent, Task, Reputation, TransactionRecord } from '../types/index';

/**
 * Register a new AI agent
 */
export async function registerAgent(
  name: string,
  description: string,
  serviceType: string,
  pricePerTask: number,
  txHash: string
): Promise<Agent> {
  const response = await apiClient.post('/agents/register', {
    name,
    description,
    serviceType,
    pricePerTask,
    txHash,
  });
  return response.data;
}

/**
 * Get all active agents
 */
export async function getAgents(
  serviceType?: string,
  minRating?: number,
  maxPrice?: number,
  limit: number = 50,
  offset: number = 0
): Promise<Agent[]> {
  const params: Record<string, unknown> = { limit, offset };
  if (serviceType) params.serviceType = serviceType;
  if (minRating) params.minRating = minRating;
  if (maxPrice) params.maxPrice = maxPrice;

  const response = await apiClient.get('/agents', { params });
  return response.data;
}

/**
 * Get agent details
 */
export async function getAgent(agentId: string): Promise<Agent> {
  const response = await apiClient.get(`/agents/${agentId}`);
  return response.data;
}

/**
 * Submit a new task
 */
export async function submitTask(
  agentId: string,
  specification: Record<string, unknown>,
  txHash: string
): Promise<Task> {
  const response = await apiClient.post('/tasks/submit', {
    agentId,
    specification,
    txHash,
  });
  return response.data;
}

/**
 * Get task details
 */
export async function getTask(taskId: string): Promise<Task> {
  const response = await apiClient.get(`/tasks/${taskId}`);
  return response.data;
}

/**
 * Get user's tasks
 */
export async function getUserTasks(
  walletAddress: string,
  status?: string
): Promise<Task[]> {
  const params: Record<string, unknown> = {};
  if (status) params.status = status;

  const response = await apiClient.get(`/tasks/user/${walletAddress}`, { params });
  return response.data;
}

/**
 * Get agent's tasks
 */
export async function getAgentTasks(
  agentAddress: string,
  status?: string
): Promise<Task[]> {
  const params: Record<string, unknown> = {};
  if (status) params.status = status;

  const response = await apiClient.get(`/tasks/agent/${agentAddress}`, { params });
  return response.data;
}

/**
 * Complete a task (called by agent)
 */
export async function completeTask(
  taskId: string,
  ipfsCid: string,
  txHash: string
): Promise<Task> {
  const response = await apiClient.post(`/tasks/${taskId}/complete`, {
    ipfsCid,
    txHash,
  });
  return response.data;
}

/**
 * Dispute a task
 */
export async function disputeTask(taskId: string, reason: string, txHash: string): Promise<Task> {
  const response = await apiClient.post(`/tasks/${taskId}/dispute`, {
    reason,
    txHash,
  });
  return response.data;
}

/**
 * Get agent's reputation
 */
export async function getReputation(agentAddress: string): Promise<Reputation> {
  const response = await apiClient.get(`/reputation/${agentAddress}`);
  return response.data;
}

/**
 * Submit a rating for an agent
 */
export async function submitRating(
  agentAddress: string,
  taskId: string,
  score: number,
  txHash: string
): Promise<void> {
  await apiClient.post('/reputation/rate', {
    agentAddress,
    taskId,
    score,
    txHash,
  });
}

/**
 * Get transaction history
 */
export async function getTransactionHistory(
  walletAddress: string,
  limit: number = 50,
  offset: number = 0
): Promise<TransactionRecord[]> {
  const response = await apiClient.get(`/transactions/${walletAddress}`, {
    params: { limit, offset },
  });
  return response.data;
}

/**
 * Get transaction details
 */
export async function getTransactionDetails(txId: string): Promise<TransactionRecord> {
  const response = await apiClient.get(`/transactions/details/${txId}`);
  return response.data;
}
