import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import apiClient from '../services/api';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';

export default function SignInPage() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    agreeTerms: false,
  });

  const { connect, wallet } = useAlgorand();
  const addNotification = useStore((state) => state.addNotification);
  const setUser = useStore((state) => state.setUser);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      const response = await apiClient.post('/auth/wallet-login', { address });

      setUser(response.data);
      localStorage.setItem('authToken', response.data.token);
      
      addNotification('success', 'Signed in successfully with Pera Wallet!');
      navigate('/marketplace');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Wallet connection failed';
      setError(errorMsg);
      addNotification('error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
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

      const endpoint = isSignUp ? '/auth/signup' : '/auth/login';
      const response = await apiClient.post(endpoint, {
        email: formData.email,
        password: formData.password,
        name: isSignUp ? formData.name : undefined,
      });

      setUser(response.data);
      localStorage.setItem('authToken', response.data.token);

      addNotification(
        'success',
        isSignUp ? 'Account created successfully!' : 'Signed in successfully!'
      );
      navigate('/marketplace');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMsg);
      addNotification('error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-gray-400">
              {isSignUp
                ? 'Join the AlgoAgents marketplace'
                : 'Sign in to your AlgoAgents account'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-start space-x-3">
              <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Auth Card */}
          <div className="bg-dark-light border border-gray-700 rounded-lg p-8">
            {/* Wallet Connect Button */}
            <button
              onClick={handleWalletConnect}
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold mb-6 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LogIn size={20} />
              <span>
                {isLoading ? 'Connecting...' : 'Connect with Pera Wallet'}
              </span>
            </button>

            {/* Divider */}
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-dark-light text-gray-500">or</span>
              </div>
            </div>

            {/* Email Form */}
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Your name"
                    className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="you@example.com"
                  className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg bg-dark border border-gray-700 focus:border-algo-teal focus:outline-none transition-colors text-white placeholder-gray-500"
                />
              </div>

              {isSignUp && (
                <div className="flex items-start space-x-2">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    id="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleInputChange}
                    className="mt-1 rounded bg-dark border-gray-700 text-algo-teal focus:ring-algo-teal"
                  />
                  <label htmlFor="agreeTerms" className="text-sm text-gray-400">
                    I agree to the{' '}
                    <a href="#" className="text-algo-teal hover:underline">
                      Terms of Service
                    </a>{' '}
                    and{' '}
                    <a href="#" className="text-algo-teal hover:underline">
                      Privacy Policy
                    </a>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg bg-algo-teal/20 hover:bg-algo-teal/30 border border-algo-teal/30 text-algo-teal font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSignUp ? (
                  <>
                    <UserPlus size={20} />
                    <span>{isLoading ? 'Creating...' : 'Create Account'}</span>
                  </>
                ) : (
                  <>
                    <LogIn size={20} />
                    <span>{isLoading ? 'Signing in...' : 'Sign In'}</span>
                  </>
                )}
              </button>
            </form>

            {/* Toggle Sign Up/In */}
            <p className="text-center text-sm text-gray-400 mt-6">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError(null);
                  setFormData({
                    email: '',
                    password: '',
                    name: '',
                    agreeTerms: false,
                  });
                }}
                className="text-algo-teal hover:underline font-semibold"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>

          {/* Footer Note */}
          <p className="text-center text-xs text-gray-500 mt-6">
            By signing in, you understand that AlgoAgents operates on the Algorand blockchain
            and transactions are immutable.
          </p>
        </div>
      </div>
    </div>
  );
}
