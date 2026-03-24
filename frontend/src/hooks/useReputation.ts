import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as contractsService from '../services/contracts';

export const useReputation = (agentAddress?: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['reputation', agentAddress],
    queryFn: () => contractsService.getReputation(agentAddress!),
    enabled: !!agentAddress && enabled,
    staleTime: 60 * 1000, // 1 minute
  });
};

export const useSubmitRating = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      agentAddress: string;
      taskId: string;
      score: number;
      txHash: string;
    }) =>
      contractsService.submitRating(
        params.agentAddress,
        params.taskId,
        params.score,
        params.txHash
      ),
    onSuccess: (_, { agentAddress }) => {
      queryClient.invalidateQueries({
        queryKey: ['reputation', agentAddress],
      });
    },
  });
};

export default useReputation;
