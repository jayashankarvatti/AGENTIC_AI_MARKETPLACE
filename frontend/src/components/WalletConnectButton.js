import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { Wallet, Loader } from 'lucide-react';
import { microAlgosToAlgos } from '../services/algorand';
export default function WalletConnectButton() {
    const { wallet, isConnecting, connect } = useAlgorand();
    const addNotification = useStore((state) => state.addNotification);
    const handleConnect = async () => {
        try {
            await connect();
            addNotification('success', 'Wallet connected successfully!');
        }
        catch (error) {
            addNotification('error', error instanceof Error ? error.message : 'Failed to connect wallet');
        }
    };
    if (wallet.connected && wallet.address) {
        const balanceInAlgos = wallet.balance ? microAlgosToAlgos(wallet.balance) : 0;
        const shortAddress = `${wallet.address?.substring(0, 6)}...${wallet.address?.substring(wallet.address.length - 4)}`;
        return (_jsxs("div", { className: "flex items-center space-x-2 px-4 py-2 rounded-lg bg-algo-teal/10 border border-algo-teal/30", children: [_jsx(Wallet, { size: 18, className: "text-algo-teal" }), _jsxs("div", { className: "text-sm", children: [_jsx("div", { className: "text-algo-teal font-semibold", children: shortAddress }), _jsxs("div", { className: "text-gray-400 text-xs", children: [balanceInAlgos.toFixed(2), " ALGO"] })] })] }));
    }
    return (_jsx("button", { onClick: handleConnect, disabled: isConnecting, className: "flex items-center space-x-2 px-4 py-2 rounded-lg bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: isConnecting ? (_jsxs(_Fragment, { children: [_jsx(Loader, { size: 18, className: "animate-spin" }), _jsx("span", { children: "Connecting..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Wallet, { size: 18 }), _jsx("span", { children: "Connect Wallet" })] })) }));
}
