import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader } from 'lucide-react';
import Navbar from '../components/Navbar';
import ReputationBadge from '../components/ReputationBadge';
import TxToast from '../components/TxToast';
import { useAgent } from '../hooks/useAgents';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { microAlgosToAlgos, algosToMicroAlgos } from '../services/algorand';
import apiClient from '../services/api';

export default function TaskSubmitPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get('agentId');
  const { wallet } = useAlgorand();
  const addNotification = useStore((state) => state.addNotification);
  const setLastTxHash = useStore((state) => state.setLastTxHash);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [taskFields, setTaskFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const { data: agent, isLoading: agentLoading } = useAgent(agentId || undefined);

  if (!wallet.connected) {
    return (
      <div className="min-h-screen bg-dark text-white flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto text-red-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Wallet Not Connected</h2>
          <p className="text-gray-400 mb-6">Please connect your wallet to submit a task</p>
          <button
            onClick={() => navigate('/signin')}
            className="px-6 py-2 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all"
          >
            Connect Wallet
          </button>
        </div>
      </div>
    );
  }

  if (!agent || agentLoading) {
    return (
      <div className="min-h-screen bg-dark text-white">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-12 bg-gray-700 rounded w-1/2" />
            <div className="h-4 bg-gray-700 rounded" />
            <div className="h-4 bg-gray-700 rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  const taskPrice = microAlgosToAlgos(agent.pricePerTask);
  const platformFee = taskPrice * 0.02;
  const totalCost = taskPrice + platformFee;

  const handleSubmitTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!wallet.balance || wallet.balance < algosToMicroAlgos(totalCost)) {
      setError(`Insufficient balance. Need ${totalCost.toFixed(2)} ALGO`);
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      // Here you would typically call the smart contract
      // For now, we'll simulate the API call
      const response = await apiClient.post('/tasks/submit', {
        agentId: Number(agent.appId),
        specification: taskFields,
        userAddress: wallet.address,
      });

      if (response.data.txHash) {
        setLastTxHash(response.data.txHash);
      }

      addNotification('success', 'Task submitted successfully!');
      navigate('/dashboard');
    } catch (err: any) {
      const errorMsg = err?.response?.data?.detail || 
                       err?.message || 
                       'Failed to submit task';
      setError(errorMsg);
      addNotification('error', errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldsForServiceType = (serviceType: string) => {
    switch (serviceType) {
      case 'data_analysis':
        return [
          { name: 'dataUrl', label: 'Data URL or IPFS CID', type: 'text', required: true },
          { name: 'analysisType', label: 'Analysis Type', type: 'text', required: true },
          { name: 'focusArea', label: 'Focus Areas', type: 'textarea', required: false },
        ];
      case 'content_generation':
        return [
          { name: 'topic', label: 'Topic', type: 'text', required: true },
          { name: 'format', label: 'Format', type: 'select', options: ['blog', 'email', 'social', 'product'], required: true },
          { name: 'tone', label: 'Tone', type: 'text', required: false },
          { name: 'wordCount', label: 'Word Count', type: 'number', required: false },
        ];
      case 'code_review':
        return [
          { name: 'repoUrl', label: 'Repository URL', type: 'text', required: true },
          { name: 'language', label: 'Programming Language', type: 'text', required: true },
          { name: 'focusAreas', label: 'Focus Areas (Security, Performance, etc.)', type: 'textarea', required: false },
        ];
      case 'research':
        return [
          { name: 'query', label: 'Research Query', type: 'text', required: true },
          { name: 'depth', label: 'Research Depth', type: 'select', options: ['quick', 'deep'], required: true },
          { name: 'format', label: 'Output Format', type: 'select', options: ['bullets', 'report'], required: true },
        ];
      default:
        return [];
    }
  };

  const fields = getFieldsForServiceType(agent.serviceType);

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Submit Task</h1>
          <p className="text-gray-400">Send a task to {agent.name}</p>
        </div>

        {/* Agent Preview */}
        <div className="bg-dark-light border border-gray-700 rounded-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center text-2xl">
                {agent.avatar}
              </div>
              <div>
                <h2 className="text-xl font-bold">{agent.name}</h2>
                <p className="text-algo-teal text-sm">{agent.serviceType.replace(/_/g, ' ')}</p>
              </div>
            </div>
            <ReputationBadge score={agent.rating} reviewCount={agent.reviewCount} />
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3">
            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Task Form */}
        <form onSubmit={handleSubmitTask} className="space-y-6">
          {/* Dynamic Fields */}
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6 space-y-4">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-400">*</span>}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    value={taskFields[field.name] || ''}
                    onChange={(e) =>
                      setTaskFields({
                        ...taskFields,
                        [field.name]: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500"
                    rows={3}
                    required={field.required}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={taskFields[field.name] || ''}
                    onChange={(e) =>
                      setTaskFields({
                        ...taskFields,
                        [field.name]: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
                    required={field.required}
                  >
                    <option value="">Select an option</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type}
                    value={taskFields[field.name] || ''}
                    onChange={(e) =>
                      setTaskFields({
                        ...taskFields,
                        [field.name]: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500"
                    required={field.required}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Cost Breakdown */}
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4">Cost Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Task Price</span>
                <span className="font-semibold">{taskPrice.toFixed(2)} ALGO</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Platform Fee (2%)</span>
                <span className="font-semibold text-gray-400">{platformFee.toFixed(4)} ALGO</span>
              </div>
              <div className="border-t border-gray-700 pt-3 flex justify-between">
                <span className="font-semibold">Total Cost</span>
                <span className="font-bold text-algo-teal text-lg">{totalCost.toFixed(4)} ALGO</span>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Your wallet balance: {wallet.balance ? microAlgosToAlgos(wallet.balance).toFixed(2) : '0'} ALGO
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader size={20} className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>Submit Task & Lock Escrow</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500">
            By submitting, you agree to lock {totalCost.toFixed(2)} ALGO in escrow on the Algorand blockchain.
          </p>
        </form>
      </div>
    </div>
  );
}
