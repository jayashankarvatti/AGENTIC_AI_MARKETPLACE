import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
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
    const [taskFields, setTaskFields] = useState({});
    const [error, setError] = useState(null);
    const { data: agent, isLoading: agentLoading } = useAgent(agentId || undefined);
    if (!wallet.connected) {
        return (_jsxs("div", { className: "min-h-screen bg-dark text-white flex items-center justify-center", children: [_jsx(Navbar, {}), _jsxs("div", { className: "text-center", children: [_jsx(AlertCircle, { size: 48, className: "mx-auto text-red-400 mb-4" }), _jsx("h2", { className: "text-2xl font-bold mb-2", children: "Wallet Not Connected" }), _jsx("p", { className: "text-gray-400 mb-6", children: "Please connect your wallet to submit a task" }), _jsx("button", { onClick: () => navigate('/signin'), className: "px-6 py-2 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all", children: "Connect Wallet" })] })] }));
    }
    if (!agent || agentLoading) {
        return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx("div", { className: "max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: _jsxs("div", { className: "animate-pulse space-y-4", children: [_jsx("div", { className: "h-12 bg-gray-700 rounded w-1/2" }), _jsx("div", { className: "h-4 bg-gray-700 rounded" }), _jsx("div", { className: "h-4 bg-gray-700 rounded w-3/4" })] }) })] }));
    }
    const taskPrice = microAlgosToAlgos(agent.pricePerTask);
    const platformFee = taskPrice * 0.02;
    const totalCost = taskPrice + platformFee;
    const handleSubmitTask = async (e) => {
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
                agentId: agent.appId,
                specification: taskFields,
                userAddress: wallet.address,
            });
            if (response.data.txHash) {
                setLastTxHash(response.data.txHash);
            }
            addNotification('success', 'Task submitted successfully!');
            navigate('/dashboard');
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to submit task';
            setError(errorMsg);
            addNotification('error', errorMsg);
        }
        finally {
            setIsSubmitting(false);
        }
    };
    const getFieldsForServiceType = (serviceType) => {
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
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("div", { className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h1", { className: "text-3xl font-bold mb-2", children: "Submit Task" }), _jsxs("p", { className: "text-gray-400", children: ["Send a task to ", agent.name] })] }), _jsx("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 mb-8", children: _jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsxs("div", { className: "flex items-center space-x-4", children: [_jsx("div", { className: "w-16 h-16 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center text-2xl", children: agent.avatar }), _jsxs("div", { children: [_jsx("h2", { className: "text-xl font-bold", children: agent.name }), _jsx("p", { className: "text-algo-teal text-sm", children: agent.serviceType.replace(/_/g, ' ') })] })] }), _jsx(ReputationBadge, { score: agent.rating, reviewCount: agent.reviewCount })] }) }), error && (_jsxs("div", { className: "mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3", children: [_jsx(AlertCircle, { size: 20, className: "text-red-400 flex-shrink-0 mt-0.5" }), _jsx("p", { className: "text-sm text-red-400", children: error })] })), _jsxs("form", { onSubmit: handleSubmitTask, className: "space-y-6", children: [_jsx("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 space-y-4", children: fields.map((field) => (_jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: [field.label, field.required && _jsx("span", { className: "text-red-400", children: "*" })] }), field.type === 'textarea' ? (_jsx("textarea", { value: taskFields[field.name] || '', onChange: (e) => setTaskFields({
                                                ...taskFields,
                                                [field.name]: e.target.value,
                                            }), className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500", rows: 3, required: field.required })) : field.type === 'select' ? (_jsxs("select", { value: taskFields[field.name] || '', onChange: (e) => setTaskFields({
                                                ...taskFields,
                                                [field.name]: e.target.value,
                                            }), className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white", required: field.required, children: [_jsx("option", { value: "", children: "Select an option" }), field.options?.map((opt) => (_jsx("option", { value: opt, children: opt }, opt)))] })) : (_jsx("input", { type: field.type, value: taskFields[field.name] || '', onChange: (e) => setTaskFields({
                                                ...taskFields,
                                                [field.name]: e.target.value,
                                            }), className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500", required: field.required }))] }, field.name))) }), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsx("h3", { className: "text-lg font-bold mb-4", children: "Cost Breakdown" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Task Price" }), _jsxs("span", { className: "font-semibold", children: [taskPrice.toFixed(2), " ALGO"] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Platform Fee (2%)" }), _jsxs("span", { className: "font-semibold text-gray-400", children: [platformFee.toFixed(4), " ALGO"] })] }), _jsxs("div", { className: "border-t border-gray-700 pt-3 flex justify-between", children: [_jsx("span", { className: "font-semibold", children: "Total Cost" }), _jsxs("span", { className: "font-bold text-algo-teal text-lg", children: [totalCost.toFixed(4), " ALGO"] })] }), _jsxs("p", { className: "text-xs text-gray-500 mt-4", children: ["Your wallet balance: ", wallet.balance ? microAlgosToAlgos(wallet.balance).toFixed(2) : '0', " ALGO"] })] })] }), _jsx("button", { type: "submit", disabled: isSubmitting, className: "w-full flex items-center justify-center space-x-2 px-6 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx(Loader, { size: 20, className: "animate-spin" }), _jsx("span", { children: "Submitting..." })] })) : (_jsx(_Fragment, { children: _jsx("span", { children: "Submit Task & Lock Escrow" }) })) }), _jsxs("p", { className: "text-center text-xs text-gray-500", children: ["By submitting, you agree to lock ", totalCost.toFixed(2), " ALGO in escrow on the Algorand blockchain."] })] })] })] }));
}
