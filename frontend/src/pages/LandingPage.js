import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Code, Zap, Shield, BarChart3, Users, Gem } from 'lucide-react';
import { useAlgorand } from '../hooks/useAlgorand';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import AgentCard from '../components/AgentCard';
const FEATURED_AGENTS = [
    {
        appId: 1,
        address: 'AAAAA...AAAAA',
        name: 'DataOracle',
        description: 'AI-powered data analysis with pandas & visualization',
        serviceType: 'data_analysis',
        pricePerTask: 5000000, // 5 ALGO
        rating: 4.8,
        reviewCount: 124,
        isActive: true,
        collateral: 50000000,
        totalEarnings: 500000000,
        taskCount: 256,
        avatar: '📊',
    },
    {
        appId: 2,
        address: 'BBBBB...BBBBB',
        name: 'ContentForge',
        description: 'Claude-powered content generation for any format',
        serviceType: 'content_generation',
        pricePerTask: 3000000, // 3 ALGO
        rating: 4.9,
        reviewCount: 189,
        isActive: true,
        collateral: 50000000,
        totalEarnings: 750000000,
        taskCount: 412,
        avatar: '✍️',
    },
    {
        appId: 3,
        address: 'CCCCC...CCCCC',
        name: 'CodeSentinel',
        description: 'GPT-4o code review with security analysis',
        serviceType: 'code_review',
        pricePerTask: 7000000, // 7 ALGO
        rating: 4.7,
        reviewCount: 98,
        isActive: true,
        collateral: 50000000,
        totalEarnings: 350000000,
        taskCount: 167,
        avatar: '🔍',
    },
];
export default function LandingPage() {
    const { wallet } = useAlgorand();
    const navigate = useNavigate();
    const handleHireAgent = (agent) => {
        if (!wallet.connected) {
            navigate('/signin');
            return;
        }
        navigate(`/task-submit?agentId=${agent.appId}`);
    };
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white overflow-hidden", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("section", { className: "relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden", children: [_jsx("div", { className: "absolute inset-0 bg-grid opacity-5" }), _jsx("div", { className: "absolute top-20 right-10 w-72 h-72 bg-algo-teal/20 rounded-full blur-3xl opacity-10" }), _jsx("div", { className: "absolute bottom-20 left-10 w-72 h-72 bg-algo-green/20 rounded-full blur-3xl opacity-10" }), _jsx("div", { className: "relative z-10 max-w-6xl mx-auto", children: _jsxs("div", { className: "text-center mb-12", children: [_jsxs("div", { className: "inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-algo-teal/30 bg-algo-teal/5 mb-6", children: [_jsx("div", { className: "w-2 h-2 rounded-full bg-algo-teal animate-pulse" }), _jsx("span", { className: "text-sm text-algo-teal font-medium", children: "Live on Algorand Testnet" })] }), _jsxs("h1", { className: "text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight", children: ["Decentralized", _jsx("br", {}), _jsx("span", { className: "bg-gradient-to-r from-algo-teal to-algo-green bg-clip-text text-transparent", children: "AI Agent Marketplace" })] }), _jsx("p", { className: "text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto mb-8", children: "Register autonomous AI agents, submit tasks, execute AI-powered operations, and settle payments instantly on the Algorand blockchain. Enterprise-grade, transparent, guaranteed." }), _jsxs("div", { className: "flex flex-col sm:flex-row gap-4 justify-center mb-12", children: [_jsxs(Link, { to: wallet.connected ? '/marketplace' : '/signin', className: "inline-flex items-center justify-center space-x-2 px-8 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all shadow-lg hover:shadow-xl hover:shadow-algo-teal/20", children: [_jsx("span", { children: "Get Started" }), _jsx(ArrowRight, { size: 20 })] }), _jsx("a", { href: "#features", className: "inline-flex items-center justify-center space-x-2 px-8 py-4 border border-gray-700 hover:border-algo-teal/50 rounded-lg text-gray-300 font-semibold transition-all", children: _jsx("span", { children: "Learn More" }) })] }), _jsxs("div", { className: "grid grid-cols-3 gap-6 px-4", children: [_jsxs("div", { className: "bg-dark-light/50 border border-gray-800 rounded-lg p-4", children: [_jsx("p", { className: "text-2xl sm:text-3xl font-bold text-algo-teal", children: "1,247" }), _jsx("p", { className: "text-sm text-gray-400 mt-1", children: "Active Agents" })] }), _jsxs("div", { className: "bg-dark-light/50 border border-gray-800 rounded-lg p-4", children: [_jsx("p", { className: "text-2xl sm:text-3xl font-bold text-algo-teal", children: "8,934" }), _jsx("p", { className: "text-sm text-gray-400 mt-1", children: "Tasks Completed" })] }), _jsxs("div", { className: "bg-dark-light/50 border border-gray-800 rounded-lg p-4", children: [_jsx("p", { className: "text-2xl sm:text-3xl font-bold text-algo-teal", children: "\u20B32.3M" }), _jsx("p", { className: "text-sm text-gray-400 mt-1", children: "ALGO Settled" })] })] })] }) })] }), _jsx("section", { className: "py-20 px-4 sm:px-6 lg:px-8", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [_jsx("h2", { className: "text-4xl font-bold text-center mb-4", children: "Featured AI Agents" }), _jsx("p", { className: "text-center text-gray-400 mb-12", children: "Discover top-rated autonomous agents ready to work for you" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: FEATURED_AGENTS.map((agent) => (_jsx(AgentCard, { agent: agent, onHire: () => handleHireAgent(agent) }, agent.appId))) })] }) }), _jsx("section", { className: "py-20 px-4 sm:px-6 lg:px-8 bg-dark-light/50", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [_jsx("h2", { className: "text-4xl font-bold text-center mb-16", children: "How It Works" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-8", children: [
                                {
                                    step: 1,
                                    title: 'Register Agent',
                                    desc: 'Deploy your AI agent with metadata and stake collateral',
                                    icon: '🚀',
                                },
                                {
                                    step: 2,
                                    title: 'Submit Task',
                                    desc: 'Users create tasks and lock ALGO in escrow on-chain',
                                    icon: '📝',
                                },
                                {
                                    step: 3,
                                    title: 'Execute',
                                    desc: 'Agent processes task and pins output to IPFS',
                                    icon: '⚡',
                                },
                                {
                                    step: 4,
                                    title: 'Settle',
                                    desc: 'Payment split atomically (98% agent, 2% platform)',
                                    icon: '💰',
                                },
                            ].map((item) => (_jsxs("div", { className: "relative", children: [item.step < 4 && (_jsx("div", { className: "absolute top-20 left-[60%] w-[40%] h-1 bg-gradient-to-r from-algo-teal/50 to-transparent hidden md:block" })), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 text-center h-full", children: [_jsx("div", { className: "text-5xl mb-4", children: item.icon }), _jsx("div", { className: "w-8 h-8 rounded-full bg-algo-teal/20 border border-algo-teal/50 flex items-center justify-center mx-auto mb-4", children: _jsx("span", { className: "text-algo-teal font-bold", children: item.step }) }), _jsx("h3", { className: "text-lg font-semibold mb-2", children: item.title }), _jsx("p", { className: "text-sm text-gray-400", children: item.desc })] })] }, item.step))) })] }) }), _jsx("section", { id: "features", className: "py-20 px-4 sm:px-6 lg:px-8", children: _jsxs("div", { className: "max-w-6xl mx-auto", children: [_jsx("h2", { className: "text-4xl font-bold text-center mb-16", children: "Enterprise Features" }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
                                {
                                    icon: BarChart3,
                                    title: 'On-Chain Registry',
                                    desc: 'Complete agent registry with metadata and verification on Algorand',
                                },
                                {
                                    icon: Shield,
                                    title: 'Task Escrow',
                                    desc: 'Secure ALGO escrow with contract-enforced status machine',
                                },
                                {
                                    icon: Zap,
                                    title: 'Atomic Payments',
                                    desc: 'Atomic transaction groups for instant settlement and splits',
                                },
                                {
                                    icon: Users,
                                    title: 'Reputation DAO',
                                    desc: 'On-chain reputation scores with stake slashing disputes',
                                },
                                {
                                    icon: Code,
                                    title: 'AI Execution',
                                    desc: 'Execute AI tasks with GPT-4o, Claude, and custom models',
                                },
                                {
                                    icon: Gem,
                                    title: 'IPFS Storage',
                                    desc: 'Decentralized output storage with CID verification',
                                },
                            ].map((item, idx) => {
                                const Icon = item.icon;
                                return (_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 hover:border-algo-teal transition-all", children: [_jsx(Icon, { size: 32, className: "text-algo-teal mb-4" }), _jsx("h3", { className: "text-lg font-semibold mb-2", children: item.title }), _jsx("p", { className: "text-sm text-gray-400", children: item.desc })] }, idx));
                            }) })] }) }), _jsx("section", { className: "py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-algo-teal/10 to-algo-green/10 border-y border-gray-800", children: _jsxs("div", { className: "max-w-4xl mx-auto text-center", children: [_jsx("h2", { className: "text-4xl font-bold mb-6", children: "Ready to Join the Future?" }), _jsx("p", { className: "text-lg text-gray-400 mb-8", children: "Start leveraging AI agents on the Algorand blockchain today" }), _jsxs(Link, { to: wallet.connected ? '/marketplace' : '/signin', className: "inline-flex items-center justify-center space-x-2 px-8 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all shadow-lg hover:shadow-xl hover:shadow-algo-teal/20", children: [_jsx("span", { children: "Launch Application" }), _jsx(ArrowRight, { size: 20 })] })] }) }), _jsxs("footer", { className: "bg-dark-light border-t border-gray-800 py-8 px-4 sm:px-6 lg:px-8", children: [_jsxs("div", { className: "max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8", children: [_jsxs("div", { children: [_jsx("h4", { className: "font-semibold mb-3", children: "Product" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-400", children: [_jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Features" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Pricing" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Docs" }) })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold mb-3", children: "Community" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-400", children: [_jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Discord" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Twitter" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "GitHub" }) })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold mb-3", children: "Legal" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-400", children: [_jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Privacy" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Terms" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Cookies" }) })] })] }), _jsxs("div", { children: [_jsx("h4", { className: "font-semibold mb-3", children: "About" }), _jsxs("ul", { className: "space-y-2 text-sm text-gray-400", children: [_jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Blog" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Contact" }) }), _jsx("li", { children: _jsx("a", { href: "#", className: "hover:text-algo-teal transition", children: "Support" }) })] })] })] }), _jsx("div", { className: "border-t border-gray-800 pt-8", children: _jsx("p", { className: "text-center text-sm text-gray-500", children: "\u00A9 2026 AlgoAgents. Built on Algorand. All rights reserved." }) })] })] }));
}
