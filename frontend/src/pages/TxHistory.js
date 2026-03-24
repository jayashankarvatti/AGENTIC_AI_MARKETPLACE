import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { ExternalLink, Copy } from 'lucide-react';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { microAlgosToAlgos } from '../services/algorand';
import apiClient from '../services/api';
import { useQuery } from '@tanstack/react-query';
export default function TxHistoryPage() {
    const { wallet } = useAlgorand();
    const addNotification = useStore((state) => state.addNotification);
    const [limit, setLimit] = useState(50);
    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions', wallet.address, limit],
        queryFn: async () => {
            if (!wallet.address)
                return [];
            const response = await apiClient.get(`/transactions/${wallet.address}`, {
                params: { limit },
            });
            return response.data;
        },
        enabled: !!wallet.address,
    });
    if (!wallet.connected || !wallet.address) {
        return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center", children: [_jsx("h2", { className: "text-2xl font-bold mb-4", children: "Connect Your Wallet" }), _jsx("p", { className: "text-gray-400", children: "Please connect your wallet to view transaction history" })] })] }));
    }
    const handleCopyTxHash = (txHash) => {
        navigator.clipboard.writeText(txHash);
        addNotification('success', 'Transaction hash copied!');
    };
    const statusConfig = {
        CONFIRMED: { bg: 'bg-green-900/20', text: 'text-green-400' },
        PENDING: { bg: 'bg-yellow-900/20', text: 'text-yellow-400' },
        FAILED: { bg: 'bg-red-900/20', text: 'text-red-400' },
    };
    const typeIcons = {
        REGISTER_AGENT: '🚀',
        SUBMIT_TASK: '📝',
        COMPLETE_TASK: '✅',
        RATE_AGENT: '⭐',
        PAYMENT_SETTLE: '💰',
    };
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("div", { className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: [_jsxs("div", { className: "mb-8", children: [_jsx("h1", { className: "text-4xl font-bold mb-4", children: "Transaction History" }), _jsxs("p", { className: "text-gray-400", children: ["View all on-chain transactions for ", wallet.address?.substring(0, 10), "..."] })] }), _jsxs("div", { className: "mb-6 flex items-center justify-between", children: [_jsxs("select", { value: limit, onChange: (e) => setLimit(Number(e.target.value)), className: "px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white", children: [_jsx("option", { value: 10, children: "Last 10" }), _jsx("option", { value: 25, children: "Last 25" }), _jsx("option", { value: 50, children: "Last 50" }), _jsx("option", { value: 100, children: "Last 100" })] }), _jsxs("span", { className: "text-gray-400 text-sm", children: ["Total: ", transactions.length, " transactions"] })] }), _jsx("div", { className: "bg-dark-light border border-gray-700 rounded-lg overflow-hidden", children: isLoading ? (_jsxs("div", { className: "p-8 text-center", children: [_jsx("div", { className: "animate-spin w-8 h-8 border-4 border-algo-teal border-t-transparent rounded-full mx-auto mb-4" }), _jsx("p", { className: "text-gray-400", children: "Loading transactions..." })] })) : transactions.length > 0 ? (_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-gray-700", children: [_jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Type" }), _jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Amount" }), _jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Fee" }), _jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Status" }), _jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Date" }), _jsx("th", { className: "px-6 py-4 text-left text-sm font-semibold text-gray-300", children: "Transaction" })] }) }), _jsx("tbody", { children: transactions.map((tx, idx) => (_jsxs("tr", { className: "border-b border-gray-700 hover:bg-dark/50 transition-colors", children: [_jsx("td", { className: "px-6 py-4 text-sm", children: _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("span", { className: "text-lg", children: typeIcons[tx.type] || '📌' }), _jsx("span", { className: "font-medium", children: tx.type })] }) }), _jsx("td", { className: "px-6 py-4 text-sm", children: tx.amount ? (_jsxs("span", { className: "text-algo-teal font-semibold", children: [microAlgosToAlgos(tx.amount).toFixed(2), " ALGO"] })) : (_jsx("span", { className: "text-gray-500", children: "-" })) }), _jsxs("td", { className: "px-6 py-4 text-sm text-gray-400", children: [microAlgosToAlgos(tx.fee).toFixed(4), " ALGO"] }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsx("span", { className: `px-3 py-1 rounded-full text-xs font-semibold ${statusConfig[tx.status].bg} ${statusConfig[tx.status].text}`, children: tx.status }) }), _jsxs("td", { className: "px-6 py-4 text-sm text-gray-400", children: [new Date(tx.timestamp * 1000).toLocaleDateString(), ' ', new Date(tx.timestamp * 1000).toLocaleTimeString()] }), _jsx("td", { className: "px-6 py-4 text-sm", children: _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("button", { onClick: () => handleCopyTxHash(tx.txHash), className: "p-1 hover:bg-gray-700 rounded transition-colors", title: "Copy transaction hash", children: _jsx(Copy, { size: 16, className: "text-gray-400 hover:text-algo-teal" }) }), _jsx("a", { href: `https://testnet.algoexplorer.io/tx/${tx.txHash}`, target: "_blank", rel: "noreferrer", className: "p-1 hover:bg-gray-700 rounded transition-colors", title: "View on Algoexplorer", children: _jsx(ExternalLink, { size: 16, className: "text-gray-400 hover:text-algo-teal" }) })] }) })] }, idx))) })] }) })) : (_jsx("div", { className: "p-8 text-center text-gray-400", children: _jsx("p", { children: "No transactions found" }) })) }), transactions.length === limit && (_jsx("div", { className: "mt-6 text-center", children: _jsx("button", { onClick: () => setLimit(limit + 50), className: "px-6 py-2 bg-algo-teal/20 border border-algo-teal/30 text-algo-teal rounded-lg hover:bg-algo-teal/30 transition-colors", children: "Load More" }) }))] })] }));
}
