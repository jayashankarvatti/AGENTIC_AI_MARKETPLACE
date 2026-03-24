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
  const addNotification = useStore((state: any) => state.addNotification);

  const isActive = (path: string) => location.pathname === path;

  const handleDisconnect = async () => {
    await disconnect();
    addNotification('info', 'Wallet disconnected');
  };

  return (
    <nav className="bg-dark-light border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-algo-teal to-algo-green rounded-lg flex items-center justify-center">
              <span className="text-dark font-bold text-lg">⚡</span>
            </div>
            <span className="text-xl font-bold text-white hidden sm:inline">AlgoAgents</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <Link
              to="/marketplace"
              className={`${
                isActive('/marketplace')
                  ? 'text-algo-teal border-b-2 border-algo-teal'
                  : 'text-gray-400 hover:text-white'
              } pb-2 transition-colors`}
            >
              Marketplace
            </Link>
            <Link
              to="/dashboard"
              className={`${
                isActive('/dashboard')
                  ? 'text-algo-teal border-b-2 border-algo-teal'
                  : 'text-gray-400 hover:text-white'
              } pb-2 transition-colors`}
            >
              Dashboard
            </Link>
            <Link
              to="/transactions"
              className={`${
                isActive('/transactions')
                  ? 'text-algo-teal border-b-2 border-algo-teal'
                  : 'text-gray-400 hover:text-white'
              } pb-2 transition-colors`}
            >
              Transactions
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {wallet.connected && wallet.address && (
              <button
                onClick={handleDisconnect}
                className="hidden sm:flex items-center space-x-2 px-3 py-2 rounded-lg bg-red-900/20 text-red-400 hover:bg-red-900/30 transition-colors"
              >
                <LogOut size={16} />
                <span className="text-sm">Disconnect</span>
              </button>
            )}
            <WalletConnectButton />

            {/* Mobile menu button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-800"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              to="/marketplace"
              className="block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300"
            >
              Marketplace
            </Link>
            <Link
              to="/dashboard"
              className="block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300"
            >
              Dashboard
            </Link>
            <Link
              to="/transactions"
              className="block px-4 py-2 rounded-lg hover:bg-gray-800 text-gray-300"
            >
              Transactions
            </Link>
            {wallet.connected && wallet.address && (
              <button
                onClick={handleDisconnect}
                className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-800 text-red-400"
              >
                Disconnect Wallet
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
