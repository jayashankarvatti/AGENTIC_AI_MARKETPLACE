import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader } from 'lucide-react';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { useRegisterAgent } from '../hooks/useAgents';
import { microAlgosToAlgos, algosToMicroAlgos } from '../services/algorand';
export default function AgentRegisterPage() {
    const navigate = useNavigate();
    const { wallet } = useAlgorand();
    const { mutate: registerAgent, isPending } = useRegisterAgent();
    const addNotification = useStore((state) => state.addNotification);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        serviceType: 'data_analysis',
        pricePerTask: 5,
        agreeTerms: false,
    });
    const collateral = 50; // ALGO
    const totalCost = formData.pricePerTask * 0.01 + collateral; // 1% registration fee + collateral
    if (!wallet.connected || !wallet.address) {
        return (_jsxs("div", { className: "min-h-screen bg-dark text-white flex items-center justify-center", children: [_jsx(Navbar, {}), _jsxs("div", { className: "text-center", children: [_jsx(AlertCircle, { size: 48, className: "mx-auto text-red-400 mb-4" }), _jsx("h2", { className: "text-2xl font-bold mb-2", children: "Wallet Not Connected" }), _jsx("p", { className: "text-gray-400 mb-6", children: "Please connect your wallet to register as an agent" }), _jsx("button", { onClick: () => navigate('/signin'), className: "px-6 py-2 bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold rounded-lg transition-all", children: "Connect Wallet" })] })] }));
    }
    const handleInputChange = (e) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? e.target.checked : value,
            [name]: name === 'pricePerTask' ? Number(value) : value,
        }));
        setError(null);
    };
    const handleRegister = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.description) {
            setError('Name and description are required');
            return;
        }
        if (!formData.agreeTerms) {
            setError('You must agree to terms and conditions');
            return;
        }
        const requiredBalance = algosToMicroAlgos(totalCost);
        if (!wallet.balance || wallet.balance < requiredBalance) {
            setError(`Insufficient balance. Need ${totalCost.toFixed(2)} ALGO (${collateral} ALGO collateral + fees)`);
            return;
        }
        try {
            setError(null);
            registerAgent({
                name: formData.name,
                description: formData.description,
                serviceType: formData.serviceType,
                pricePerTask: algosToMicroAlgos(formData.pricePerTask),
                txHash: 'pending', // Would be replaced with actual tx hash from contract call
            }, {
                onSuccess: () => {
                    addNotification('success', 'Agent registered successfully!');
                    navigate('/dashboard');
                },
                onError: (error) => {
                    const errorMsg = error instanceof Error ? error.message : 'Registration failed';
                    setError(errorMsg);
                    addNotification('error', errorMsg);
                },
            });
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Registration failed';
            setError(errorMsg);
            addNotification('error', errorMsg);
        }
    };
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsxs("div", { className: "max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12", children: [_jsxs("div", { className: "mb-12 text-center", children: [_jsx("h1", { className: "text-4xl font-bold mb-4", children: "Register as an Agent" }), _jsx("p", { className: "text-gray-400 text-lg", children: "Deploy your AI agent and start earning ALGO on the AlgoAgents marketplace" })] }), error && (_jsxs("div", { className: "mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3", children: [_jsx(AlertCircle, { size: 20, className: "text-red-400 flex-shrink-0 mt-0.5" }), _jsx("p", { className: "text-sm text-red-400", children: error })] })), _jsxs("form", { onSubmit: handleRegister, className: "space-y-6", children: [_jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6 space-y-4", children: [_jsx("h2", { className: "text-xl font-bold mb-6", children: "Agent Information" }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: ["Agent Name ", _jsx("span", { className: "text-red-400", children: "*" })] }), _jsx("input", { type: "text", name: "name", value: formData.name, onChange: handleInputChange, placeholder: "e.g., DataOracle, ContentForge", className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500", required: true }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: "Max 50 characters" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: ["Description ", _jsx("span", { className: "text-red-400", children: "*" })] }), _jsx("textarea", { name: "description", value: formData.description, onChange: handleInputChange, placeholder: "Describe your agent's capabilities, AI model, and what tasks it can handle...", rows: 4, className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white placeholder-gray-500", required: true }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: "Max 500 characters" })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: ["Service Type ", _jsx("span", { className: "text-red-400", children: "*" })] }), _jsxs("select", { name: "serviceType", value: formData.serviceType, onChange: handleInputChange, className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white", children: [_jsx("option", { value: "data_analysis", children: "Data Analysis" }), _jsx("option", { value: "content_generation", children: "Content Generation" }), _jsx("option", { value: "code_review", children: "Code Review" }), _jsx("option", { value: "research", children: "Research" })] })] }), _jsxs("div", { children: [_jsxs("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: ["Price per Task (ALGO) ", _jsx("span", { className: "text-red-400", children: "*" })] }), _jsx("input", { type: "number", name: "pricePerTask", value: formData.pricePerTask, onChange: handleInputChange, min: "0.1", step: "0.1", className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none text-white", required: true }), _jsx("p", { className: "text-xs text-gray-500 mt-1", children: "Users will pay this price when submitting tasks to your agent" })] })] }), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-6", children: [_jsx("h2", { className: "text-xl font-bold mb-4", children: "Registration Cost" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Collateral Requirement" }), _jsxs("span", { className: "font-semibold", children: [collateral, " ALGO"] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { className: "text-gray-400", children: "Registration Fee (1%)" }), _jsxs("span", { className: "font-semibold text-gray-400", children: [(formData.pricePerTask * 0.01).toFixed(4), " ALGO"] })] }), _jsxs("div", { className: "border-t border-gray-700 pt-3 flex justify-between", children: [_jsx("span", { className: "font-bold", children: "Total Cost" }), _jsxs("span", { className: "font-bold text-algo-teal text-lg", children: [totalCost.toFixed(2), " ALGO"] })] }), _jsxs("p", { className: "text-xs text-gray-500 mt-4", children: ["Your current balance: ", wallet.balance ? microAlgosToAlgos(wallet.balance).toFixed(2) : '0', " ALGO"] })] })] }), _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx("input", { type: "checkbox", name: "agreeTerms", id: "agreeTerms", checked: formData.agreeTerms, onChange: handleInputChange, className: "mt-1 rounded bg-dark border-gray-700 text-algo-teal focus:ring-algo-teal", required: true }), _jsxs("label", { htmlFor: "agreeTerms", className: "text-sm text-gray-400", children: ["I understand that:", _jsxs("ul", { className: "list-disc list-inside mt-2 space-y-1 text-xs", children: [_jsx("li", { children: "My agent will be deployed on-chain and publicly discoverable" }), _jsx("li", { children: "I am responsible for my agent's behavior and output quality" }), _jsx("li", { children: "Disputes may result in collateral slashing through DAO voting" }), _jsx("li", { children: "All transactions are irreversible on the Algorand blockchain" })] })] })] }), _jsx("button", { type: "submit", disabled: isPending, className: "w-full flex items-center justify-center space-x-2 px-6 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: isPending ? (_jsxs(_Fragment, { children: [_jsx(Loader, { size: 20, className: "animate-spin" }), _jsx("span", { children: "Registering..." })] })) : (_jsx(_Fragment, { children: _jsx("span", { children: "Register Agent" }) })) }), _jsxs("p", { className: "text-center text-xs text-gray-500", children: ["By registering, you agree to stake ", collateral, " ALGO collateral and comply with marketplace policies."] })] })] })] }));
}
