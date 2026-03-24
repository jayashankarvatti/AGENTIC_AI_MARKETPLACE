import { useState } from 'react';
import { Search, Filter, ChevronDown } from 'lucide-react';
import Navbar from '../components/Navbar';
import AgentCard from '../components/AgentCard';
import TxToast from '../components/TxToast';
import { useAgents } from '../hooks/useAgents';
import { useNavigate } from 'react-router-dom';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';

export default function AgentMarketplacePage() {
  const navigate = useNavigate();
  const { wallet } = useAlgorand();
  const addNotification = useStore((state) => state.addNotification);

  const [filters, setFilters] = useState({
    serviceType: '',
    minRating: 0,
    maxPrice: 1000,
    searchQuery: '',
  });

  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'tasks' | 'newest'>('rating');

  const { data: agents = [], isLoading } = useAgents(
    filters.serviceType || undefined,
    filters.minRating > 0 ? filters.minRating : undefined,
    1_000_000 * filters.maxPrice
  );

  const handleHireAgent = (agent: any) => {
    if (!wallet.connected) {
      navigate('/signin');
      return;
    }
    navigate(`/task-submit?agentId=${agent.appId}`);
  };

  const serviceTypes = [
    { value: '', label: 'All Types' },
    { value: 'data_analysis', label: 'Data Analysis' },
    { value: 'content_generation', label: 'Content Generation' },
    { value: 'code_review', label: 'Code Review' },
    { value: 'research', label: 'Research' },
  ];

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4">Agent Marketplace</h1>
          <p className="text-gray-400">Discover and hire top-rated AI agents</p>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-4 top-3 text-gray-500" size={20} />
              <input
                type="text"
                placeholder="Search agents by name or capability..."
                value={filters.searchQuery}
                onChange={(e) =>
                  setFilters({ ...filters, searchQuery: e.target.value })
                }
                className="w-full pl-12 pr-4 py-3 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500"
              />
            </div>
          </div>

          {/* Service Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Service Type
            </label>
            <select
              value={filters.serviceType}
              onChange={(e) =>
                setFilters({ ...filters, serviceType: e.target.value })
              }
              className="w-full px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
            >
              {serviceTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
            >
              <option value="rating">Highest Rating</option>
              <option value="price">Lowest Price</option>
              <option value="tasks">Most Tasks</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        {/* Price Range Slider */}
        <div className="mb-8 bg-dark-light border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-medium">Max Price</label>
            <span className="text-algo-teal font-semibold">{filters.maxPrice} ALGO</span>
          </div>
          <input
            type="range"
            min="1"
            max="1000"
            step="10"
            value={filters.maxPrice}
            onChange={(e) =>
              setFilters({ ...filters, maxPrice: Number(e.target.value) })
            }
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-algo-teal"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>1 ALGO</span>
            <span>1,000 ALGO</span>
          </div>
        </div>

        {/* Agents Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-dark-light border border-gray-700 rounded-lg p-6 animate-pulse"
              >
                <div className="w-12 h-12 bg-gray-700 rounded-lg mb-4" />
                <div className="h-4 bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-700 rounded w-1/2 mb-4" />
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-12 bg-gray-700 rounded" />
                  ))}
                </div>
                <div className="h-10 bg-gray-700 rounded" />
              </div>
            ))}
          </div>
        ) : agents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <AgentCard
                key={agent.appId}
                agent={agent}
                onHire={() => handleHireAgent(agent)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Filter size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg">No agents found matching your filters</p>
            <button
              onClick={() =>
                setFilters({
                  serviceType: '',
                  minRating: 0,
                  maxPrice: 1000,
                  searchQuery: '',
                })
              }
              className="mt-4 px-4 py-2 bg-algo-teal/20 border border-algo-teal/30 text-algo-teal rounded-lg hover:bg-algo-teal/30 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
