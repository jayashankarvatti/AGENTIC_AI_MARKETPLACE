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
    } catch (error) {
      addNotification(
        'error',
        error instanceof Error ? error.message : 'Failed to connect wallet'
      );
    }
  };

  if (wallet.connected && wallet.address) {
    const balanceInAlgos = wallet.balance ? microAlgosToAlgos(wallet.balance) : 0;
    const shortAddress = `${wallet.address?.substring(0, 6)}...${wallet.address?.substring(
      wallet.address.length - 4
    )}`;

    return (
      <div className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-algo-teal/10 border border-algo-teal/30">
        <Wallet size={18} className="text-algo-teal" />
        <div className="text-sm">
          <div className="text-algo-teal font-semibold">{shortAddress}</div>
          <div className="text-gray-400 text-xs">{balanceInAlgos.toFixed(2)} ALGO</div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={isConnecting}
      className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-algo-teal hover:bg-algo-teal/90 text-dark font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isConnecting ? (
        <>
          <Loader size={18} className="animate-spin" />
          <span>Connecting...</span>
        </>
      ) : (
        <>
          <Wallet size={18} />
          <span>Connect Wallet</span>
        </>
      )}
    </button>
  );
}
