import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Clock, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { microAlgosToAlgos } from '../services/algorand';
export default function TaskCard({ task, onDetail }) {
    const amountInAlgos = microAlgosToAlgos(task.amountMicroAlgos);
    const statusConfig = {
        PENDING: {
            icon: _jsx(Clock, { size: 16 }),
            color: 'text-yellow-400 bg-yellow-900/20',
            label: 'Pending',
        },
        RUNNING: {
            icon: _jsx(Loader, { size: 16, className: "animate-spin" }),
            color: 'text-blue-400 bg-blue-900/20',
            label: 'Running',
        },
        COMPLETE: {
            icon: _jsx(CheckCircle, { size: 16 }),
            color: 'text-green-400 bg-green-900/20',
            label: 'Complete',
        },
        DISPUTED: {
            icon: _jsx(AlertCircle, { size: 16 }),
            color: 'text-red-400 bg-red-900/20',
            label: 'Disputed',
        },
    };
    const status = statusConfig[task.status] || statusConfig.PENDING;
    return (_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-4 hover:border-algo-teal transition-all cursor-pointer", children: [_jsxs("div", { className: "flex items-start justify-between mb-3", children: [_jsxs("div", { children: [_jsxs("h4", { className: "text-sm font-semibold text-white", children: ["Task #", task.taskId.slice(0, 8)] }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: new Date(task.createdAt * 1000).toLocaleDateString() })] }), _jsxs("div", { className: `flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${status.color}`, children: [status.icon, _jsx("span", { children: status.label })] })] }), _jsxs("div", { className: "space-y-2 mb-3", children: [_jsxs("p", { className: "text-gray-400 text-sm", children: [_jsx("span", { className: "text-gray-500", children: "User:" }), " ", task.userId.slice(0, 10), "..."] }), _jsxs("p", { className: "text-gray-400 text-sm", children: [_jsx("span", { className: "text-gray-500", children: "Agent:" }), " ", task.agentAddress.slice(0, 10), "..."] })] }), _jsxs("div", { className: "flex items-center justify-between pt-3 border-t border-gray-700", children: [_jsxs("div", { children: [_jsx("p", { className: "text-xs text-gray-500", children: "Amount" }), _jsxs("p", { className: "text-sm font-semibold text-algo-teal", children: [amountInAlgos.toFixed(2), " ALGO"] })] }), onDetail && (_jsx("button", { onClick: onDetail, className: "px-3 py-1 bg-algo-teal/10 hover:bg-algo-teal/20 border border-algo-teal/30 rounded text-xs text-algo-teal font-medium transition-all", children: "Details" }))] })] }));
}
