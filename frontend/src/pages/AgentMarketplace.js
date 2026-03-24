import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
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
    const [sortBy, setSortBy] = useState('rating');
    const { data: agents = [], isLoading } = useAgents(filters.serviceType || undefined, filters.minRating > 0 ? filters.minRating : undefined, 1000000 * filters.maxPrice);
    const handleHireAgent = (agent) => {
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
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: [_jsxs("div", { className: "mb-12", children: [_jsx("h1", { className: "text-4xl font-bold mb-4", children: "Agent Marketplace" }), _jsx("p", { className: "text-gray-400", children: "Discover and hire top-rated AI agents" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8", children: [_jsx("div", { className: "lg:col-span-2", children: _jsxs("div", { className: "relative", children: [_jsx(Search, { className: "absolute left-4 top-3 text-gray-500", size: 20 }), _jsx("input", { type: "text", placeholder: "Search agents by name or capability...", value: filters.searchQuery, onChange: (e) => setFilters({ ...filters, searchQuery: e.target.value }), className: "w-full pl-12 pr-4 py-3 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500" })] }) }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: "Service Type" }), _jsx("select", { value: filters.serviceType, onChange: (e) => setFilters({ ...filters, serviceType: e.target.value }), className: "w-full px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white", children: serviceTypes.map((type) => (_jsx("option", { value: type.value, children: type.label }, type.value))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: "Sort By" }), _jsxs("select", { value: sortBy, onChange: (e) => setSortBy(e.target.value), className: "w-full px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white", children: [_jsx("option", { value: "rating", children: "Highest Rating" }), _jsx("option", { value: "price", children: "Lowest Price" }), _jsx("option", { value: "tasks", children: "Most Tasks" }), _jsx("option", { value: "newest", children: "Newest" })] })] })] }), _jsxs("div", { className: "mb-8 bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("label", { className: "text-sm font-medium", children: "Max Price" }), _jsxs("span", { className: "text-algo-teal font-semibold", children: [filters.maxPrice, " ALGO"] })] }), _jsx("input", { type: "range", min: "1", max: "1000", step: "10", value: filters.maxPrice, onChange: (e) => setFilters({ ...filters, maxPrice: Number(e.target.value) }), className: "w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-algo-teal" }), _jsxs("div", { className: "flex justify-between text-xs text-gray-500 mt-2", children: [_jsx("span", { children: "1 ALGO" }), _jsx("span", { children: "1,000 ALGO" })] })] }), isLoading ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: [...Array(6)].map((_, i) => (_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 animate-pulse", children: [_jsx("div", { className: "w-12 h-12 bg-gray-700 rounded-lg mb-4" }), _jsx("div", { className: "h-4 bg-gray-700 rounded w-3/4 mb-2" }), _jsx("div", { className: "h-4 bg-gray-700 rounded w-1/2 mb-4" }), _jsx("div", { className: "grid grid-cols-3 gap-2 mb-4", children: [...Array(3)].map((_, j) => (_jsx("div", { className: "h-12 bg-gray-700 rounded" }, j))) }), _jsx("div", { className: "h-10 bg-gray-700 rounded" })] }, i))) })) : agents.length > 0 ? (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: agents.map((agent) => (_jsx(AgentCard, { agent: agent, onHire: () => handleHireAgent(agent) }, agent.appId))) })) : (_jsxs("div", { className: "text-center py-12", children: [_jsx(Filter, { size: 48, className: "mx-auto text-gray-600 mb-4" }), _jsx("p", { className: "text-gray-400 text-lg", children: "No agents found matching your filters" }), _jsx("button", { onClick: () => setFilters({
                                    serviceType: '',
                                    minRating: 0,
                                    maxPrice: 1000,
                                    searchQuery: '',
                                }), className: "mt-4 px-4 py-2 bg-algo-teal/20 border border-algo-teal/30 text-algo-teal rounded-lg hover:bg-algo-teal/30 transition-colors", children: "Clear Filters" })] }))] })] }));
}
