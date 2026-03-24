import { useState } from 'react';
import { ExternalLink, Copy } from 'lucide-react';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import { useAlgorand } from '../hooks/useAlgorand';
import { useStore } from '../store/useStore';
import { microAlgosToAlgos } from '../services/algorand';
import apiClient from '../services/api';
import { useQuery } from '@tanstack/react-query';

interface Transaction {
  txHash: string;
  type: string;
  amount?: number;
  fee: number;
  timestamp: number;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
  note?: string;
}

export default function TxHistoryPage() {
  const { wallet } = useAlgorand();
  const addNotification = useStore((state) => state.addNotification);
  const [limit, setLimit] = useState(50);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions', wallet.address, limit],
    queryFn: async () => {
      if (!wallet.address) return [];
      const response = await apiClient.get(`/transactions/${wallet.address}`, {
        params: { limit },
      });
      return response.data;
    },
    enabled: !!wallet.address,
  });

  if (!wallet.connected || !wallet.address) {
    return (
      <div className="min-h-screen bg-dark text-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-gray-400">
            Please connect your wallet to view transaction history
          </p>
        </div>
      </div>
    );
  }

  const handleCopyTxHash = (txHash: string) => {
    navigator.clipboard.writeText(txHash);
    addNotification('success', 'Transaction hash copied!');
  };

  const statusConfig: Record<string, { bg: string; text: string }> = {
    CONFIRMED: { bg: 'bg-green-900/20', text: 'text-green-400' },
    PENDING: { bg: 'bg-yellow-900/20', text: 'text-yellow-400' },
    FAILED: { bg: 'bg-red-900/20', text: 'text-red-400' },
  };

  const typeIcons: Record<string, string> = {
    REGISTER_AGENT: '🚀',
    SUBMIT_TASK: '📝',
    COMPLETE_TASK: '✅',
    RATE_AGENT: '⭐',
    PAYMENT_SETTLE: '💰',
  };

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Transaction History</h1>
          <p className="text-gray-400">
            View all on-chain transactions for {wallet.address?.substring(0, 10)}...
          </p>
        </div>

        {/* Filter */}
        <div className="mb-6 flex items-center justify-between">
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="px-4 py-2 rounded-lg bg-dark-light border border-gray-700 focus:border-algo-teal focus:outline-none text-white"
          >
            <option value={10}>Last 10</option>
            <option value={25}>Last 25</option>
            <option value={50}>Last 50</option>
            <option value={100}>Last 100</option>
          </select>
          <span className="text-gray-400 text-sm">
            Total: {transactions.length} transactions
          </span>
        </div>

        {/* Transactions Table */}
        <div className="bg-dark-light border border-gray-700 rounded-lg overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin w-8 h-8 border-4 border-algo-teal border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-400">Loading transactions...</p>
            </div>
          ) : transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Fee
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Transaction
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx: Transaction, idx: number) => (
                    <tr
                      key={idx}
                      className="border-b border-gray-700 hover:bg-dark/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">
                            {typeIcons[tx.type] || '📌'}
                          </span>
                          <span className="font-medium">{tx.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {tx.amount ? (
                          <span className="text-algo-teal font-semibold">
                            {microAlgosToAlgos(tx.amount).toFixed(2)} ALGO
                          </span>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {microAlgosToAlgos(tx.fee).toFixed(4)} ALGO
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            statusConfig[tx.status].bg
                          } ${statusConfig[tx.status].text}`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {new Date(tx.timestamp * 1000).toLocaleDateString()}{' '}
                        {new Date(tx.timestamp * 1000).toLocaleTimeString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleCopyTxHash(tx.txHash)}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            title="Copy transaction hash"
                          >
                            <Copy size={16} className="text-gray-400 hover:text-algo-teal" />
                          </button>
                          <a
                            href={`https://testnet.algoexplorer.io/tx/${tx.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            title="View on Algoexplorer"
                          >
                            <ExternalLink
                              size={16}
                              className="text-gray-400 hover:text-algo-teal"
                            />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-400">
              <p>No transactions found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {transactions.length === limit && (
          <div className="mt-6 text-center">
            <button
              onClick={() => setLimit(limit + 50)}
              className="px-6 py-2 bg-algo-teal/20 border border-algo-teal/30 text-algo-teal rounded-lg hover:bg-algo-teal/30 transition-colors"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
