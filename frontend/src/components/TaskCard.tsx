import { Clock, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { microAlgosToAlgos } from '../services/algorand';
import type { Task } from '../types/index';

interface TaskCardProps {
  task: Task;
  onDetail?: () => void;
}

export default function TaskCard({ task, onDetail }: TaskCardProps) {
  const amountInAlgos = microAlgosToAlgos(task.amountMicroAlgos);

  const statusConfig: Record<
    string,
    { icon: React.ReactNode; color: string; label: string }
  > = {
    PENDING: {
      icon: <Clock size={16} />,
      color: 'text-yellow-400 bg-yellow-900/20',
      label: 'Pending',
    },
    RUNNING: {
      icon: <Loader size={16} className="animate-spin" />,
      color: 'text-blue-400 bg-blue-900/20',
      label: 'Running',
    },
    COMPLETE: {
      icon: <CheckCircle size={16} />,
      color: 'text-green-400 bg-green-900/20',
      label: 'Complete',
    },
    DISPUTED: {
      icon: <AlertCircle size={16} />,
      color: 'text-red-400 bg-red-900/20',
      label: 'Disputed',
    },
  };

  const status = statusConfig[task.status] || statusConfig.PENDING;

  return (
    <div className="bg-dark-light border border-gray-700 rounded-lg p-4 hover:border-algo-teal transition-all cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="text-sm font-semibold text-white">Task #{task.taskId.slice(0, 8)}</h4>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(task.createdAt * 1000).toLocaleDateString()}
          </p>
        </div>
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.icon}
          <span>{status.label}</span>
        </div>
      </div>

      <div className="space-y-2 mb-3">
        <p className="text-gray-400 text-sm">
          <span className="text-gray-500">User:</span> {task.userId.slice(0, 10)}...
        </p>
        <p className="text-gray-400 text-sm">
          <span className="text-gray-500">Agent:</span> {task.agentAddress.slice(0, 10)}...
        </p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-700">
        <div>
          <p className="text-xs text-gray-500">Amount</p>
          <p className="text-sm font-semibold text-algo-teal">{amountInAlgos.toFixed(2)} ALGO</p>
        </div>
        {onDetail && (
          <button
            onClick={onDetail}
            className="px-3 py-1 bg-algo-teal/10 hover:bg-algo-teal/20 border border-algo-teal/30 rounded text-xs text-algo-teal font-medium transition-all"
          >
            Details
          </button>
        )}
      </div>
    </div>
  );
}
