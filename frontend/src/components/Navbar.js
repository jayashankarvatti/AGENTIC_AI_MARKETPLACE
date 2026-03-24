import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import WalletConnectButton from './WalletConnectButton';
export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const { wallet, disconnect } = useAlgorand();
    const addNotification = useStore((state) => state.addNotification);
    const isActive = (path) => location.pathname === path;
    const handleDisconnect = async () => {
        await disconnect();
        addNotification('info', 'Wallet disconnected');
    };
    return (_jsx("nav", { className: "bg-dark-light border-b border-gray-800 sticky top-0 z-50", children: _jsxs("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8", children: [_jsxs("div", { className: "flex justify-between items-center h-16", children: [_jsxs(Link, { to: "/", className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-8 h-8 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center", children: _jsx("span", { className: "text-dark font-bold text-lg", children: "\u26A1" }) }), _jsx("span", { className: "text-xl font-bold text-white hidden sm:inline", children: "AlgoAgents" })] }), _jsxs("div", { className: "hidden md:flex space-x-8", children: [_jsx(Link, { to: "/marketplace", className: `${isActive('/marketplace')
                                        ? 'text-algo-teal border-b-2 border-algo-teal'
                                        : 'text-gray-400 hover:text-white'} pb-2 transition-colors`, children: "Marketplace" }), _jsx(Link, { to: "/dashboard", className: `${isActive('/dashboard')
                                        ? 'text-algo-teal border-b-2 border-algo-teal'
                                        : 'text-gray-400 hover:text-white'} pb-2 transition-colors`, children: "Dashboard" }), _jsx(Link, { to: "/transactions", className: `${isActive('/transactions')
                                        ? 'text-algo-teal border-b-2 border-algo-teal'
                                        : 'text-gray-400 hover:text-white'} pb-2 transition-colors`, children: "Transactions" })] }), _jsxs("div", { className: "flex items-center space-x-4", children: [wallet.connected && wallet.address && (_jsxs("button", { onClick: handleDisconnect, className: "hidden sm:flex items-center space-x-2 px-3 py-2 rounded-lg bg-red-900/20 text-red-400 hover:bg-red-900/30 transition-colors", children: [_jsx(LogOut, { size: 16 }), _jsx("span", { className: "text-sm", children: "Disconnect" })] })), _jsx(WalletConnectButton, {}), _jsx("button", { onClick: () => setIsOpen(!isOpen), className: "md:hidden p-2 rounded-lg hover:bg-gray-800", children: isOpen ? _jsx(X, { size: 24 }) : _jsx(Menu, { size: 24 }) })] })] }), isOpen && (_jsxs("div", { className: "md:hidden pb-4 space-y-2", children: [_jsx(Link, { to: "/marketplace", className: "block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300", children: "Marketplace" }), _jsx(Link, { to: "/dashboard", className: "block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300", children: "Dashboard" }), _jsx(Link, { to: "/transactions", className: "block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300", children: "Transactions" }), wallet.connected && wallet.address && (_jsx("button", { onClick: handleDisconnect, className: "w-full text-left px-4 py-2 rounded-lg hover:bg-gray-800 text-red-400", children: "Disconnect Wallet" }))] }))] }) }));
}
