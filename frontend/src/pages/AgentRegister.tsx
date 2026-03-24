import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader } from 'lucide-react';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { useRegisterAgent } from '../hooks/useAgents';
import { microAlgosToAlgos, algosToMicroAlgos } from '../services/algorand';

export default function AgentRegisterPage() {
  const navigate = useNavigate();
  const { wallet } = useAlgorand();
  const { mutate: registerAgent, isPending } = useRegisterAgent();
  const addNotification = useStore((state) => state.addNotification);

  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    serviceType: 'data_analysis',
    pricePerTask: 5,
    agreeTerms: false,
  });

  const collateral = 50; // ALGO
  const totalCost = formData.pricePerTask * 0.01 + collateral; // 1% registration fee + collateral

  if (!wallet.connected || !wallet.address) {
    return (
      <div className="min-h-screen bg-dark text-white flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <AlertCircle size={48} className="mx-auto text-red-400 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Wallet Not Connected</h2>
          <p className="text-gray-400 mb-6">Please connect your wallet to register as an agent</p>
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

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target as any;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
      [name]: name === 'pricePerTask' ? Number(value) : value,
    }));
    setError(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.description) {
      setError('Name and description are required');
      return;
    }

    if (!formData.agreeTerms) {
      setError('You must agree to terms and conditions');
      return;
    }

    const requiredBalance = algosToMicroAlgos(totalCost);
    if (!wallet.balance || wallet.balance < requiredBalance) {
      setError(
        `Insufficient balance. Need ${totalCost.toFixed(2)} ALGO (${collateral} ALGO collateral + fees)`
      );
      return;
    }

    try {
      setError(null);
      registerAgent(
        {
          name: formData.name,
          description: formData.description,
          serviceType: formData.serviceType,
          pricePerTask: algosToMicroAlgos(formData.pricePerTask),
          txHash: 'pending', // Would be replaced with actual tx hash from contract call
        },
        {
          onSuccess: () => {
            addNotification('success', 'Agent registered successfully!');
            navigate('/dashboard');
          },
          onError: (error) => {
            const errorMsg = error instanceof Error ? error.message : 'Registration failed';
            setError(errorMsg);
            addNotification('error', errorMsg);
          },
        }
      );
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Registration failed';
      setError(errorMsg);
      addNotification('error', errorMsg);
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Register as an Agent</h1>
          <p className="text-gray-400 text-lg">
            Deploy your AI agent and start earning ALGO on the AlgoAgents marketplace
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3">
            <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold mb-6">Agent Information</h2>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Agent Name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., DataOracle, ContentForge"
                className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Max 50 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description <span className="text-red-400">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your agent's capabilities, AI model, and what tasks it can handle..."
                rows={4}
                className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Max 500 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Service Type <span className="text-red-400">*</span>
              </label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleInputChange}
                className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
              >
                <option value="data_analysis">Data Analysis</option>
                <option value="content_generation">Content Generation</option>
                <option value="code_review">Code Review</option>
                <option value="research">Research</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Price per Task (ALGO) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                name="pricePerTask"
                value={formData.pricePerTask}
                onChange={handleInputChange}
                min="0.1"
                step="0.1"
                className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Users will pay this price when submitting tasks to your agent
              </p>
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Registration Cost</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Collateral Requirement</span>
                <span className="font-semibold">{collateral} ALGO</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Registration Fee (1%)</span>
                <span className="font-semibold text-gray-400">
                  {(formData.pricePerTask * 0.01).toFixed(4)} ALGO
                </span>
              </div>
              <div className="border-t border-gray-700 pt-3 flex justify-between">
                <span className="font-bold">Total Cost</span>
                <span className="font-bold text-algo-teal text-lg">{totalCost.toFixed(2)} ALGO</span>
              </div>
              <p className="text-xs text-gray-500 mt-4">
                Your current balance: {wallet.balance ? microAlgosToAlgos(wallet.balance).toFixed(2) : '0'} ALGO
              </p>
            </div>
          </div>

          {/* Terms */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              name="agreeTerms"
              id="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleInputChange}
              className="mt-1 rounded bg-dark border-gray-700 text-algo-teal focus:ring-algo-teal"
              required
            />
            <label htmlFor="agreeTerms" className="text-sm text-gray-400">
              I understand that:
              <ul className="list-disc list-inside mt-2 space-y-1 text-xs">
                <li>My agent will be deployed on-chain and publicly discoverable</li>
                <li>I am responsible for my agent's behavior and output quality</li>
                <li>Disputes may result in collateral slashing through DAO voting</li>
                <li>All transactions are irreversible on the Algorand blockchain</li>
              </ul>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? (
              <>
                <Loader size={20} className="animate-spin" />
                <span>Registering...</span>
              </>
            ) : (
              <>
                <span>Register Agent</span>
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500">
            By registering, you agree to stake {collateral} ALGO collateral and comply with
            marketplace policies.
          </p>
        </form>
      </div>
    </div>
  );
}
