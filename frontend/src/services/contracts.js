import apiClient from './api';
/**
 * Register a new AI agent
 */
export async function registerAgent(name, description, serviceType, pricePerTask, txHash) {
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
export async function getAgents(serviceType, minRating, maxPrice, limit = 50, offset = 0) {
    const params = { limit, offset };
    if (serviceType)
        params.serviceType = serviceType;
    if (minRating)
        params.minRating = minRating;
    if (maxPrice)
        params.maxPrice = maxPrice;
    const response = await apiClient.get('/agents', { params });
    return response.data;
}
/**
 * Get agent details
 */
export async function getAgent(agentId) {
    const response = await apiClient.get(`/agents/${agentId}`);
    return response.data;
}
/**
 * Submit a new task
 */
export async function submitTask(agentId, specification, txHash) {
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
export async function getTask(taskId) {
    const response = await apiClient.get(`/tasks/${taskId}`);
    return response.data;
}
/**
 * Get user's tasks
 */
export async function getUserTasks(walletAddress, status) {
    const params = {};
    if (status)
        params.status = status;
    const response = await apiClient.get(`/tasks/user/${walletAddress}`, { params });
    return response.data;
}
/**
 * Get agent's tasks
 */
export async function getAgentTasks(agentAddress, status) {
    const params = {};
    if (status)
        params.status = status;
    const response = await apiClient.get(`/tasks/agent/${agentAddress}`, { params });
    return response.data;
}
/**
 * Complete a task (called by agent)
 */
export async function completeTask(taskId, ipfsCid, txHash) {
    const response = await apiClient.post(`/tasks/${taskId}/complete`, {
        ipfsCid,
        txHash,
    });
    return response.data;
}
/**
 * Dispute a task
 */
export async function disputeTask(taskId, reason, txHash) {
    const response = await apiClient.post(`/tasks/${taskId}/dispute`, {
        reason,
        txHash,
    });
    return response.data;
}
/**
 * Get agent's reputation
 */
export async function getReputation(agentAddress) {
    const response = await apiClient.get(`/reputation/${agentAddress}`);
    return response.data;
}
/**
 * Submit a rating for an agent
 */
export async function submitRating(agentAddress, taskId, score, txHash) {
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
export async function getTransactionHistory(walletAddress, limit = 50, offset = 0) {
    const response = await apiClient.get(`/transactions/${walletAddress}`, {
        params: { limit, offset },
    });
    return response.data;
}
/**
 * Get transaction details
 */
export async function getTransactionDetails(txId) {
    const response = await apiClient.get(`/transactions/details/${txId}`);
    return response.data;
}
