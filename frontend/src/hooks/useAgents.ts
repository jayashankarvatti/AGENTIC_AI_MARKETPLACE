import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as contractsService from '../services/contracts';

export const useAgents = (
  serviceType?: string,
  minRating?: number,
  maxPrice?: number,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['agents', { serviceType, minRating, maxPrice }],
    queryFn: () =>
      contractsService.getAgents(serviceType, minRating, maxPrice),
    enabled,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useAgent = (agentId?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['agent', agentId],
    queryFn: () => contractsService.getAgent(agentId!),
    enabled: !!agentId && enabled,
    staleTime: 30 * 1000,
  });
};

export const useRegisterAgent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      name: string;
      description: string;
      serviceType: string;
      pricePerTask: number;
      txHash: string;
    }) =>
      contractsService.registerAgent(
        params.name,
        params.description,
        params.serviceType,
        params.pricePerTask,
        params.txHash
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agents'] });
    },
  });
};

export default useAgents;
