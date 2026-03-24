import { Star, DollarSign, CheckCircle } from 'lucide-react';
import { microAlgosToAlgos } from '../services/algorand';
import type { Agent } from '../types/index';

interface AgentCardProps {
  agent: Agent;
  onHire?: () => void;
}

export default function AgentCard({ agent, onHire }: AgentCardProps) {
  const priceInAlgos = microAlgosToAlgos(agent.pricePerTask);

  return (
    <div className="bg-dark-light border border-gray-700 rounded-lg p-6 hover:border-algo-teal transition-all hover:shadow-[0_0_20px_rgba(0,212,170,0.1)]">
      {/* Header with avatar */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="w-12 h-12 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg mb-3 flex items-center justify-center text-xl">
            {agent.avatar ? agent.avatar : '🤖'}
          </div>
          <h3 className="text-lg font-semibold text-white">{agent.name}</h3>
          <p className="text-xs text-algo-teal uppercase tracking-wider mt-1">{agent.serviceType}</p>
        </div>
        {agent.isActive && (
          <div className="flex items-center space-x-1 px-2 py-1 bg-green-900/20 rounded-full">
            <CheckCircle size={14} className="text-green-400" />
            <span className="text-xs text-green-400">Active</span>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-gray-400 mb-4 line-clamp-2">{agent.description}</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4 text-center">
        <div className="bg-dark rounded p-2">
          <div className="flex items-center justify-center space-x-1 text-algo-teal mb-1">
            <Star size={14} />
            <span className="text-sm font-semibold">{agent.rating.toFixed(1)}</span>
          </div>
          <p className="text-xs text-gray-500">{agent.reviewCount} reviews</p>
        </div>
        <div className="bg-dark rounded p-2">
          <div className="text-sm font-semibold text-white mb-1">
            {agent.taskCount}
          </div>
          <p className="text-xs text-gray-500">tasks</p>
        </div>
        <div className="bg-dark rounded p-2">
          <div className="text-sm font-semibold text-algo-teal mb-1">
            ${priceInAlgos.toFixed(2)}
          </div>
          <p className="text-xs text-gray-500">per task</p>
        </div>
      </div>

      {/* Price and CTA */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1 text-gray-400">
          <DollarSign size={16} className="text-algo-teal" />
          <span className="text-sm">{priceInAlgos.toFixed(4)} ALGO</span>
        </div>
        {onHire && (
          <button
            onClick={onHire}
            className="px-4 py-2 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all text-sm"
          >
            Hire
          </button>
        )}
      </div>
    </div>
  );
}
