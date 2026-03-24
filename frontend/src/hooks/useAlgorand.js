import { useCallback, useState, useEffect } from 'react';
import { PeraWalletConnect } from '@perawallet/connect';
import { useStore } from '../store/useStore';
import { getAccountInfo, waitForConfirmation, } from '../services/algorand';
const peraWallet = new PeraWalletConnect();
export const useAlgorand = () => {
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState(null);
    const wallet = useStore((state) => state.wallet);
    const setWalletAddress = useStore((state) => state.setWalletAddress);
    const setWalletConnected = useStore((state) => state.setWalletConnected);
    const setWalletBalance = useStore((state) => state.setWalletBalance);
    const setWalletError = useStore((state) => state.setWalletError);
    const disconnect = useStore((state) => state.disconnect);
    // Connect wallet
    const connect = useCallback(async () => {
        try {
            setIsConnecting(true);
            setError(null);
            const accounts = await peraWallet.connect();
            const userAccount = accounts[0];
            if (!userAccount) {
                throw new Error('No account selected');
            }
            // Fetch account info
            const accountInfo = await getAccountInfo(userAccount);
            setWalletAddress(userAccount);
            setWalletBalance(accountInfo.amount);
            setWalletConnected(true);
            setWalletError(undefined);
            return userAccount;
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to connect wallet';
            setError(errorMsg);
            setWalletError(errorMsg);
            throw err;
        }
        finally {
            setIsConnecting(false);
        }
    }, [setWalletAddress, setWalletConnected, setWalletBalance, setWalletError]);
    // Disconnect wallet
    const handleDisconnect = useCallback(async () => {
        await peraWallet.disconnect();
        disconnect();
        setError(null);
    }, [disconnect]);
    // Refresh balance
    const refreshBalance = useCallback(async () => {
        if (!wallet.address)
            return;
        try {
            const accountInfo = await getAccountInfo(wallet.address);
            setWalletBalance(accountInfo.amount);
        }
        catch (err) {
            console.error('Failed to refresh balance:', err);
        }
    }, [wallet.address, setWalletBalance]);
    // Wait for transaction confirmation
    const confirmTransaction = useCallback(async (txId, maxRounds = 1000) => {
        try {
            const confirmation = await waitForConfirmation(txId, maxRounds);
            await refreshBalance();
            return confirmation;
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Transaction confirmation failed';
            setError(errorMsg);
            throw err;
        }
    }, [refreshBalance]);
    // Reconnect on mount if previously connected
    useEffect(() => {
        const reconnect = async () => {
            try {
                const savedAccounts = await peraWallet.reconnectSession();
                if (savedAccounts && savedAccounts.length > 0) {
                    const userAccount = savedAccounts[0];
                    const accountInfo = await getAccountInfo(userAccount);
                    setWalletAddress(userAccount);
                    setWalletBalance(accountInfo.amount);
                    setWalletConnected(true);
                }
            }
            catch (err) {
                console.log('No previous wallet session');
            }
        };
        reconnect();
    }, [setWalletAddress, setWalletConnected, setWalletBalance]);
    return {
        wallet,
        isConnecting,
        error,
        connect,
        disconnect: handleDisconnect,
        refreshBalance,
        confirmTransaction,
        peraWallet,
    };
};
export default useAlgorand;
