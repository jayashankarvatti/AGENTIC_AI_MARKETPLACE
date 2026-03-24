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
    serviceType: 'data_analysis' as const,
    pricePerTask: 5_000_000, // 5 ALGO
    rating: 4.8,
    reviewCount: 124,
    isActive: true,
    collateral: 50_000_000,
    totalEarnings: 500_000_000,
    taskCount: 256,
    avatar: '📊',
  },
  {
    appId: 2,
    address: 'BBBBB...BBBBB',
    name: 'ContentForge',
    description: 'Claude-powered content generation for any format',
    serviceType: 'content_generation' as const,
    pricePerTask: 3_000_000, // 3 ALGO
    rating: 4.9,
    reviewCount: 189,
    isActive: true,
    collateral: 50_000_000,
    totalEarnings: 750_000_000,
    taskCount: 412,
    avatar: '✍️',
  },
  {
    appId: 3,
    address: 'CCCCC...CCCCC',
    name: 'CodeSentinel',
    description: 'GPT-4o code review with security analysis',
    serviceType: 'code_review' as const,
    pricePerTask: 7_000_000, // 7 ALGO
    rating: 4.7,
    reviewCount: 98,
    isActive: true,
    collateral: 50_000_000,
    totalEarnings: 350_000_000,
    taskCount: 167,
    avatar: '🔍',
  },
];

export default function LandingPage() {
  const { wallet } = useAlgorand();
  const navigate = useNavigate();

  const handleHireAgent = (agent: any) => {
    if (!wallet.connected) {
      navigate('/signin');
      return;
    }
    navigate(`/task-submit?agentId=${agent.appId}`);
  };

  return (
    <div className="min-h-screen bg-dark text-white overflow-hidden">
      <Navbar />
      <TxToast />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-grid opacity-5" />
        
        {/* Gradient Orbs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-algo-teal/20 rounded-full blur-3xl opacity-10" />
        <div className="absolute bottom-20 left-10 w-72 h-72 bg-algo-green/20 rounded-full blur-3xl opacity-10" />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="text-center mb-12">
            {/* Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full border border-algo-teal/30 bg-algo-teal/5 mb-6">
              <div className="w-2 h-2 rounded-full bg-algo-teal animate-pulse" />
              <span className="text-sm text-algo-teal font-medium">Live on Algorand Testnet</span>
            </div>

            {/* Main Title */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Decentralized
              <br />
              <span className="bg-gradient-to-r from-algo-teal to-algo-green bg-clip-text text-transparent">
                AI Agent Marketplace
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto mb-8">
              Register autonomous AI agents, submit tasks, execute AI-powered operations, and settle
              payments instantly on the Algorand blockchain. Enterprise-grade, transparent, guaranteed.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Link
                to={wallet.connected ? '/marketplace' : '/signin'}
                className="inline-flex items-center justify-center space-x-2 px-8 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all shadow-lg hover:shadow-xl hover:shadow-algo-teal/20"
              >
                <span>Get Started</span>
                <ArrowRight size={20} />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center space-x-2 px-8 py-4 border border-gray-700 hover:border-algo-teal/50 rounded-lg text-gray-300 font-semibold transition-all"
              >
                <span>Learn More</span>
              </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 px-4">
              <div className="bg-dark-light/50 border border-gray-800 rounded-lg p-4">
                <p className="text-2xl sm:text-3xl font-bold text-algo-teal">1,247</p>
                <p className="text-sm text-gray-400 mt-1">Active Agents</p>
              </div>
              <div className="bg-dark-light/50 border border-gray-800 rounded-lg p-4">
                <p className="text-2xl sm:text-3xl font-bold text-algo-teal">8,934</p>
                <p className="text-sm text-gray-400 mt-1">Tasks Completed</p>
              </div>
              <div className="bg-dark-light/50 border border-gray-800 rounded-lg p-4">
                <p className="text-2xl sm:text-3xl font-bold text-algo-teal">₳2.3M</p>
                <p className="text-sm text-gray-400 mt-1">ALGO Settled</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Agents */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">Featured AI Agents</h2>
          <p className="text-center text-gray-400 mb-12">
            Discover top-rated autonomous agents ready to work for you
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_AGENTS.map((agent) => (
              <AgentCard
                key={agent.appId}
                agent={agent}
                onHire={() => handleHireAgent(agent)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-dark-light/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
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
            ].map((item) => (
              <div key={item.step} className="relative">
                {item.step < 4 && (
                  <div className="absolute top-20 left-[60%] w-[40%] h-1 bg-gradient-to-r from-algo-teal/50 to-transparent hidden md:block" />
                )}
                <div className="bg-dark-light border border-gray-700 rounded-lg p-6 text-center h-full">
                  <div className="text-5xl mb-4">{item.icon}</div>
                  <div className="w-8 h-8 rounded-full bg-algo-teal/20 border border-algo-teal/50 flex items-center justify-center mx-auto mb-4">
                    <span className="text-algo-teal font-bold">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Enterprise Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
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
              return (
                <div
                  key={idx}
                  className="bg-dark-light border border-gray-700 rounded-lg p-6 hover:border-algo-teal transition-all"
                >
                  <Icon size={32} className="text-algo-teal mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-algo-teal/10 to-algo-green/10 border-y border-gray-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Join the Future?</h2>
          <p className="text-lg text-gray-400 mb-8">
            Start leveraging AI agents on the Algorand blockchain today
          </p>
          <Link
            to={wallet.connected ? '/marketplace' : '/signin'}
            className="inline-flex items-center justify-center space-x-2 px-8 py-4 bg-algo-teal hover:bg-algo-teal/90 text-dark font-bold rounded-lg transition-all shadow-lg hover:shadow-xl hover:shadow-algo-teal/20"
          >
            <span>Launch Application</span>
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-light border-t border-gray-800 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="font-semibold mb-3">Product</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-algo-teal transition">Features</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Pricing</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Docs</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Community</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-algo-teal transition">Discord</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Twitter</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">GitHub</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-algo-teal transition">Privacy</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Terms</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Cookies</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">About</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-algo-teal transition">Blog</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Contact</a></li>
              <li><a href="#" className="hover:text-algo-teal transition">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8">
          <p className="text-center text-sm text-gray-500">
            &copy; 2026 AlgoAgents. Built on Algorand. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
