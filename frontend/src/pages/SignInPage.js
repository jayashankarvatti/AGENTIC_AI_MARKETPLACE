import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
export default function SignInPage() {
    const navigate = useNavigate();
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        agreeTerms: false,
    });
    const { connect, wallet } = useAlgorand();
    const addNotification = useStore((state) => state.addNotification);
    const setUser = useStore((state) => state.setUser);
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
        setError(null);
    };
    const handleWalletConnect = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const address = await connect();
            // Create/fetch user from backend
            const response = await fetch('/api/auth/wallet-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ address }),
            });
            if (!response.ok)
                throw new Error('Wallet login failed');
            const userData = await response.json();
            setUser(userData);
            localStorage.setItem('authToken', userData.token);
            addNotification('success', 'Signed in successfully with Pera Wallet!');
            navigate('/marketplace');
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Wallet connection failed';
            setError(errorMsg);
            addNotification('error', errorMsg);
        }
        finally {
            setIsLoading(false);
        }
    };
    const handleEmailAuth = async (e) => {
        e.preventDefault();
        if (!formData.email || !formData.password) {
            setError('Email and password are required');
            return;
        }
        if (isSignUp && !formData.name) {
            setError('Name is required for sign up');
            return;
        }
        if (isSignUp && !formData.agreeTerms) {
            setError('You must agree to terms and conditions');
            return;
        }
        try {
            setIsLoading(true);
            setError(null);
            const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/login';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    name: isSignUp ? formData.name : undefined,
                }),
            });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Authentication failed');
            }
            const userData = await response.json();
            setUser(userData);
            localStorage.setItem('authToken', userData.token);
            addNotification('success', isSignUp ? 'Account created successfully!' : 'Signed in successfully!');
            navigate('/marketplace');
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Authentication failed';
            setError(errorMsg);
            addNotification('error', errorMsg);
        }
        finally {
            setIsLoading(false);
        }
    };
    return (_jsxs("div", { className: "min-h-screen bg-dark text-white", children: [_jsx(Navbar, {}), _jsx(TxToast, {}), _jsx("div", { className: "min-h-[calc(100vh-64px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12", children: _jsxs("div", { className: "w-full max-w-md", children: [_jsxs("div", { className: "text-center mb-8", children: [_jsx("h1", { className: "text-4xl font-bold mb-2", children: isSignUp ? 'Create Account' : 'Welcome Back' }), _jsx("p", { className: "text-gray-400", children: isSignUp
                                        ? 'Join the AlgoAgents marketplace'
                                        : 'Sign in to your AlgoAgents account' })] }), error && (_jsxs("div", { className: "mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3", children: [_jsx(AlertCircle, { size: 20, className: "text-red-400 flex-shrink-0 mt-0.5" }), _jsx("p", { className: "text-sm text-red-400", children: error })] })), _jsxs("div", { className: "bg-dark-light border border-gray-700 rounded-lg p-8", children: [_jsxs("button", { onClick: handleWalletConnect, disabled: isLoading, className: "w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold mb-6 transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: [_jsx(LogIn, { size: 20 }), _jsx("span", { children: isLoading ? 'Connecting...' : 'Connect with Pera Wallet' })] }), _jsxs("div", { className: "relative mb-6", children: [_jsx("div", { className: "absolute inset-0 flex items-center", children: _jsx("div", { className: "w-full border-t border-gray-700" }) }), _jsx("div", { className: "relative flex justify-center text-sm", children: _jsx("span", { className: "px-2 bg-dark-light text-gray-500", children: "or" }) })] }), _jsxs("form", { onSubmit: handleEmailAuth, className: "space-y-4", children: [isSignUp && (_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: "Full Name" }), _jsx("input", { type: "text", name: "name", value: formData.name, onChange: handleInputChange, placeholder: "Your name", className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500" })] })), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: "Email" }), _jsx("input", { type: "email", name: "email", value: formData.email, onChange: handleInputChange, placeholder: "you@example.com", className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-gray-300 mb-2", children: "Password" }), _jsx("input", { type: "password", name: "password", value: formData.password, onChange: handleInputChange, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500" })] }), isSignUp && (_jsxs("div", { className: "flex items-start space-x-2", children: [_jsx("input", { type: "checkbox", name: "agreeTerms", id: "agreeTerms", checked: formData.agreeTerms, onChange: handleInputChange, className: "mt-1 rounded bg-dark border-gray-700 text-algo-teal focus:ring-algo-teal" }), _jsxs("label", { htmlFor: "agreeTerms", className: "text-sm text-gray-400", children: ["I agree to the", ' ', _jsx("a", { href: "#", className: "text-algo-teal hover:underline", children: "Terms of Service" }), ' ', "and", ' ', _jsx("a", { href: "#", className: "text-algo-teal hover:underline", children: "Privacy Policy" })] })] })), _jsx("button", { type: "submit", disabled: isLoading, className: "w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-algo-teal/20 hover:bg-algo-teal/30 border border-algo-teal/30 text-algo-teal font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: isSignUp ? (_jsxs(_Fragment, { children: [_jsx(UserPlus, { size: 20 }), _jsx("span", { children: isLoading ? 'Creating...' : 'Create Account' })] })) : (_jsxs(_Fragment, { children: [_jsx(LogIn, { size: 20 }), _jsx("span", { children: isLoading ? 'Signing in...' : 'Sign In' })] })) })] }), _jsxs("p", { className: "text-center text-sm text-gray-400 mt-6", children: [isSignUp ? 'Already have an account?' : "Don't have an account?", ' ', _jsx("button", { onClick: () => {
                                                setIsSignUp(!isSignUp);
                                                setError(null);
                                                setFormData({
                                                    email: '',
                                                    password: '',
                                                    name: '',
                                                    agreeTerms: false,
                                                });
                                            }, className: "text-algo-teal hover:underline font-semibold", children: isSignUp ? 'Sign In' : 'Sign Up' })] })] }), _jsx("p", { className: "text-center text-xs text-gray-500 mt-6", children: "By signing in, you understand that AlgoAgents operates on the Algorand blockchain and transactions are immutable." })] }) })] }));
}
