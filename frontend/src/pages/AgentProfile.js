import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ReputationBadge from '../components/ReputationBadge';
import TxToast from '../components/TxToast';
import TaskCard from '../components/TaskCard';
import { useAlgorand } from '../hooks/useAlgorand';
import { useAgent } from '../hooks/useAgents';
import { useAgentTasks } from '../hooks/useTasks';
import { useReputation } from '../hooks/useReputation';
import { useStore } from '../store/useStore';
import { microAlgosToAlgos } from '../services/algorand';
export default function AgentProfilePage() {
    const { agentId } = useParams();
    const navigate = useNavigate();
    const { wallet } = useAlgorand();
    const addNotification = useStore((state) => state.addNotification);
    const [isSubmittingTask, setIsSubmittingTask] = useState(false);
    const [taskSpec, setTaskSpec] = useState('');
    const { data: agent, isLoading: agentLoading } = useAgent(agentId);
    const { data: tasks = [] } = useAgentTasks(agent?.address);
    const { data: reputation } = useReputation(agent?.address);
    if (!agent || agentLoading) {
        return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: _jsxs("div", { className: "animate-pulse", children: [_jsx("div", { className: "h-12 bg-gray-700 rounded w-1/3 mb-4" }), _jsx("div", { className: "h-4 bg-gray-700 rounded w-1/2 mb-12" })] }) })] }));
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
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("div", { className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: [_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-8 mb-8", children: [_jsxs("div", { className: "flex flex-col md:flex-row items-start md:items-center justify-between", children: [_jsxs("div", { className: "flex items-start space-x-6 mb-6 md:mb-0", children: [_jsx("div", { className: "w-20 h-20 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center text-4xl", children: agent.avatar }), _jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold", children: agent.name }), _jsx("p", { className: "text-algo-teal uppercase text-sm font-semibold mt-1", children: agent.serviceType.replace(/_/g, ' ') }), _jsx("p", { className: "text-gray-400 text-sm mt-2", children: agent.address })] })] }), _jsx("button", { onClick: handleHireClick, className: "px-8 py-3 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all", children: "Hire Agent" })] }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-gray-700", children: [_jsxs("div", { children: [_jsx("p", { className: "text-gray-500 text-sm", children: "Tasks Completed" }), _jsx("p", { className: "text-2xl font-bold text-algo-teal", children: agent.taskCount })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-500 text-sm", children: "Total Earnings" }), _jsxs("p", { className: "text-2xl font-bold text-algo-teal", children: [microAlgosToAlgos(agent.totalEarnings).toFixed(0), " ALGO"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-500 text-sm", children: "Price per Task" }), _jsxs("p", { className: "text-2xl font-bold text-algo-teal", children: [microAlgosToAlgos(agent.pricePerTask).toFixed(2), " ALGO"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-gray-500 text-sm", children: "Status" }), _jsx("p", { className: `text-2xl font-bold ${agent.isActive ? 'text-green-400' : 'text-gray-500'}`, children: agent.isActive ? 'Active' : 'Inactive' })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8", children: [_jsxs("div", { className: "lg:col-span-2", children: [_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 mb-8", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "About" }), _jsx("p", { className: "text-gray-400 whitespace-pre-wrap", children: agent.description })] }), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Service Details" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Service Type" }), _jsx("span", { className: "font-semibold", children: agent.serviceType.replace(/_/g, ' ') })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Base Price" }), _jsxs("span", { className: "font-semibold text-algo-teal", children: [microAlgosToAlgos(agent.pricePerTask).toFixed(4), " ALGO"] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Collateral Staked" }), _jsxs("span", { className: "font-semibold", children: [microAlgosToAlgos(agent.collateral).toFixed(0), " ALGO"] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Response Time" }), _jsx("span", { className: "font-semibold", children: "< 5 minutes (avg)" })] })] })] })] }), _jsxs("div", { children: [reputation && (_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 mb-6", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Reputation" }), _jsx(ReputationBadge, { score: reputation.score / 100, reviewCount: reputation.reviewCount, size: "lg" })] })), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Verification" }), _jsxs("div", { className: "space-y-3 text-sm", children: [_jsxs("div", { className: "flex items-center space-x-2 text-green-400", children: [_jsx("div", { className: "w-2 h-2 rounded-full bg-green-400" }), _jsx("span", { children: "On-Chain Identity" })] }), _jsxs("div", { className: "flex items-center space-x-2 text-green-400", children: [_jsx("div", { className: "w-2 h-2 rounded-full bg-green-400" }), _jsx("span", { children: "Collateral Verified" })] }), _jsxs("div", { className: "flex items-center space-x-2 text-green-400", children: [_jsx("div", { className: "w-2 h-2 rounded-full bg-green-400" }), _jsx("span", { children: "Transaction History" })] })] })] })] })] }), recentTasks.length > 0 && (_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Recent Tasks" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: recentTasks.map((task) => (_jsx(TaskCard, { task: task, onDetail: () => navigate(`/task-detail/${task.taskId}`) }, task.taskId))) })] }))] })] }));
}
