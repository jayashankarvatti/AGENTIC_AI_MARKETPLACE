import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as contractsService from '../services/contracts';
export const useAgents = (serviceType, minRating, maxPrice, enabled = true) => {
    return useQuery({
        queryKey: ['agents', { serviceType, minRating, maxPrice }],
        queryFn: () => contractsService.getAgents(serviceType, minRating, maxPrice),
        enabled,
        staleTime: 30 * 1000, // 30 seconds
    });
};
export const useAgent = (agentId, enabled = true) => {
    return useQuery({
        queryKey: ['agent', agentId],
        queryFn: () => contractsService.getAgent(agentId),
        enabled: !!agentId && enabled,
        staleTime: 30 * 1000,
    });
};
export const useRegisterAgent = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (params) => contractsService.registerAgent(params.name, params.description, params.serviceType, params.pricePerTask, params.txHash),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['agents'] });
        },
    });
};
export default useAgents;
