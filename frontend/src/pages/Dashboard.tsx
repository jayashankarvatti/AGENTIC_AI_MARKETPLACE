import { useState } from 'react';
import { Tabs, TabsContent, TabsList } from '../components/Tabs';
import Navbar from '../components/Navbar';
import TxToast from '../components/TxToast';
import TaskCard from '../components/TaskCard';
import { useAlgorand } from '../hooks/useAlgorand';
import { useTasks } from '../hooks/useTasks';
import { useNavigate } from 'react-router-dom';
import { Activity, TrendingUp, Wallet } from 'lucide-react';
import { microAlgosToAlgos } from '../services/algorand';

export default function DashboardPage() {
  const { wallet } = useAlgorand();
  const navigate = useNavigate();
  const { data: tasks = [] } = useTasks(wallet.address);
  
  const pendingTasks = tasks.filter((t) => t.status === 'PENDING');
  const runningTasks = tasks.filter((t) => t.status === 'RUNNING');
  const completedTasks = tasks.filter((t) => t.status === 'COMPLETE');

  const totalSpent = tasks.reduce((sum, t) => sum + t.amountMicroAlgos, 0);
  const completionRate = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;

  if (!wallet.connected || !wallet.address) {
    return (
      <div className="min-h-screen bg-dark text-white flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Connect Your Wallet</h2>
          <p className="text-gray-400">Please connect your wallet to view your dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark text-white">
      <Navbar />
      <TxToast />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-400">Welcome back! Here's your activity overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Tasks</p>
                <p className="text-3xl font-bold text-white mt-2">{tasks.length}</p>
              </div>
              <Activity size={32} className="text-algo-teal opacity-50" />
            </div>
          </div>

          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Completed</p>
                <p className="text-3xl font-bold text-green-400 mt-2">{completedTasks.length}</p>
              </div>
              <TrendingUp size={32} className="text-green-400 opacity-50" />
            </div>
          </div>

          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Spent</p>
                <p className="text-3xl font-bold text-algo-teal mt-2">
                  {microAlgosToAlgos(totalSpent).toFixed(1)} ALGO
                </p>
              </div>
              <Wallet size={32} className="text-algo-teal opacity-50" />
            </div>
          </div>

          <div className="bg-dark-light border border-gray-700 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Completion Rate</p>
                <p className="text-3xl font-bold text-blue-400 mt-2">{completionRate.toFixed(0)}%</p>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-blue-400 border-t-blue-600 animate-spin opacity-50" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-dark-light border border-gray-700 rounded-lg overflow-hidden">
          <div className="flex border-b border-gray-700">
            <button className="flex-1 px-6 py-4 text-left font-semibold border-b-2 border-algo-teal text-algo-teal">
              Overview
            </button>
            <button
              onClick={() => navigate('/transactions')}
              className="flex-1 px-6 py-4 text-left font-semibold text-gray-400 hover:text-white transition-colors"
            >
              Transactions
            </button>
          </div>

          <div className="p-6">
            {/* Active Tasks */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-4">
                Active Tasks ({pendingTasks.length + runningTasks.length})
              </h2>
              {pendingTasks.length + runningTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...pendingTasks, ...runningTasks].map((task) => (
                    <TaskCard
                      key={task.taskId}
                      task={task}
                      onDetail={() => navigate(`/task-detail/${task.taskId}`)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>No active tasks. Ready to hire an agent?</p>
                  <button
                    onClick={() => navigate('/marketplace')}
                    className="mt-4 px-4 py-2 bg-algo-teal/20 border border-algo-teal/30 text-algo-teal rounded-lg hover:bg-algo-teal/30 transition-colors"
                  >
                    Browse Marketplace
                  </button>
                </div>
              )}
            </div>

            {/* Completed Tasks */}
            <div>
              <h2 className="text-xl font-bold mb-4">Completed Tasks ({completedTasks.length})</h2>
              {completedTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {completedTasks.slice(0, 6).map((task) => (
                    <TaskCard
                      key={task.taskId}
                      task={task}
                      onDetail={() => navigate(`/task-detail/${task.taskId}`)}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">
                  No completed tasks yet
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
