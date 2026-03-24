import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ExternalLink, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import ReputationBadge from '../components/ReputationBadge';
import TxToast from '../components/TxToast';
import TaskCard from '../components/TaskCard';
import { useAlgorand } from '../hooks/useAlgorand';
import { useAgent } from '../hooks/useAgents';
import { useAgentTasks, useSubmitTask } from '../hooks/useTasks';
import { useReputation } from '../hooks/useReputation';
import { useStore } from '../store/useStore';
import { microAlgosToAlgos } from '../services/algorand';

export default function AgentProfilePage() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const { wallet } = useAlgorand();
  const addNotification = useStore((state) => state.addNotification);

  const [isSubmittingTask, setIsSubmittingTask] = useState(false);
  const [taskSpec, setTaskSpec] = useState('');

  const { data: agent, isLoading: agentLoading } = useAgent(agentId);
  const { data: tasks = [] } = useAgentTasks(agent?.address);
  const { data: reputation } = useReputation(agent?.address);

  if (!agent || agentLoading) {
    return (
      <div className="min-h-screen bg-dark text-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-700 rounded w-1/3 mb-4" />
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-12" />
          </div>
        </div>
      </div>
    );
  }

  const handleHireClick = () => {
    if (!wallet.connected) {
      addNotification('error', 'Please connect your wallet first');
      navigate('/signin');
      return;
    }
    navigate(`/task-submit?agentId=${agentId}`);
  };

  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="bg-dark-light border border-gray-700 rounded-lg p-8 mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
            <div className="flex items-start space-x-6 mb-6 md:mb-0">
              <div className="w-20 h-20 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center text-4xl">
                {agent.avatar}
              </div>
              <div>
                <h1 className="text-3xl font-bold">{agent.name}</h1>
                <p className="text-algo-teal uppercase text-sm font-semibold mt-1">
                  {agent.serviceType.replace(/_/g, ' ')}
                </p>
                <p className="text-gray-400 text-sm mt-2">{agent.address}</p>
              </div>
            </div>

            <button
              onClick={handleHireClick}
              className="px-8 py-3 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all"
            >
              Hire Agent
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-gray-700">
            <div>
              <p className="text-gray-500 text-sm">Tasks Completed</p>
              <p className="text-2xl font-bold text-algo-teal">{agent.taskCount}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Total Earnings</p>
              <p className="text-2xl font-bold text-algo-teal">
                {microAlgosToAlgos(agent.totalEarnings).toFixed(0)} ALGO
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Price per Task</p>
              <p className="text-2xl font-bold text-algo-teal">
                {microAlgosToAlgos(agent.pricePerTask).toFixed(2)} ALGO
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Status</p>
              <p className={`text-2xl font-bold ${agent.isActive ? 'text-green-400' : 'text-gray-500'}`}>
                {agent.isActive ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
        </div>

        {/* Description and Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-dark-light border border-gray-700 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-gray-400 whitespace-pre-wrap">{agent.description}</p>
            </div>

            {/* Service Details */}
            <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Service Details</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Service Type</span>
                  <span className="font-semibold">{agent.serviceType.replace(/_/g, ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Base Price</span>
                  <span className="font-semibold text-algo-teal">
                    {microAlgosToAlgos(agent.pricePerTask).toFixed(4)} ALGO
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Collateral Staked</span>
                  <span className="font-semibold">
                    {microAlgosToAlgos(agent.collateral).toFixed(0)} ALGO
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Response Time</span>
                  <span className="font-semibold">
                    &lt; 5 minutes (avg)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div>
            {/* Reputation */}
            {reputation && (
              <div className="bg-dark-light border border-gray-700 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-bold mb-4">Reputation</h3>
                <ReputationBadge
                  score={reputation.score / 100}
                  reviewCount={reputation.reviewCount}
                  size="lg"
                />
              </div>
            )}

            {/* Verification */}
            <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Verification</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-2 text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span>On-Chain Identity</span>
                </div>
                <div className="flex items-center space-x-2 text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span>Collateral Verified</span>
                </div>
                <div className="flex items-center space-x-2 text-green-400">
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                  <span>Transaction History</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        {recentTasks.length > 0 && (
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Recent Tasks</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentTasks.map((task) => (
                <TaskCard
                  key={task.taskId}
                  task={task}
                  onDetail={() => navigate(`/task-detail/${task.taskId}`)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
