import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as contractsService from '../services/contracts';
export const useTasks = (userAddress, enabled = true) => {
    return useQuery({
        queryKey: ['tasks', userAddress],
        queryFn: () => contractsService.getUserTasks(userAddress),
        enabled: !!userAddress && enabled,
        staleTime: 10 * 1000, // 10 seconds for tasks
    });
};
export const useAgentTasks = (agentAddress, enabled = true) => {
    return useQuery({
        queryKey: ['agentTasks', agentAddress],
        queryFn: () => contractsService.getAgentTasks(agentAddress),
        enabled: !!agentAddress && enabled,
        staleTime: 10 * 1000,
    });
};
export const useTask = (taskId, enabled = true) => {
    return useQuery({
        queryKey: ['task', taskId],
        queryFn: () => contractsService.getTask(taskId),
        enabled: !!taskId && enabled,
        staleTime: 5 * 1000,
    });
};
export const useSubmitTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params) => contractsService.submitTask(params.agentId, params.specification, params.txHash),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};
export const useCompleteTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params) => contractsService.completeTask(params.taskId, params.ipfsCid, params.txHash),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};
export const useDisputeTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params) => contractsService.disputeTask(params.taskId, params.reason, params.txHash),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};
export default useTasks;
