import algosdk from 'algosdk';

const ALGORAND_NODE_URL = import.meta.env.VITE_ALGORAND_NODE_URL || 'https://testnet-api.algonode.cloud';
const ALGORAND_INDEXER_URL = import.meta.env.VITE_ALGORAND_INDEXER_URL || 'https://testnet-idx.algonode.cloud';

const token = '';
const server = ALGORAND_NODE_URL;
const port = 443;

export const algodClient = new algosdk.Algodv2(token, server, port);

export const indexerClient = new algosdk.Indexer(token, ALGORAND_INDEXER_URL, port);

/**
 * Get account info from Algorand node
 */
export async function getAccountInfo(address: string) {
  try {
    const accountInfo = await algodClient.accountInformation(address).do();
    return accountInfo;
  } catch (error) {
    console.error('Error fetching account info:', error);
    throw error;
  }
}

/**
 * Get pending transaction info
 */
export async function getPendingTransactionInfo(txId: string) {
  try {
    const txInfo = await algodClient.pendingTransactionInformation(txId).do();
    return txInfo;
  } catch (error) {
    console.error('Error fetching pending transaction:', error);
    throw error;
  }
}

/**
 * Get transaction details from indexer (for confirmed transactions)
 */
export async function getTransactionDetails(txId: string) {
  try {
    const resp = await indexerClient.searchForTransactions().txid(txId).do();
    return resp.transactions?.[0];
  } catch (error) {
    console.error('Error fetching transaction details:', error);
    throw error;
  }
}

/**
 * Get account transactions from indexer
 */
export async function getAccountTransactions(
  address: string,
  limit: number = 10,
  minRound?: number,
  maxRound?: number
) {
  try {
    let query = indexerClient.searchForTransactions().address(address).limit(limit);
    
    if (minRound) query = query.minRound(minRound);
    if (maxRound) query = query.maxRound(maxRound);
    
    const resp = await query.do();
    return resp.transactions || [];
  } catch (error) {
    console.error('Error fetching account transactions:', error);
    throw error;
  }
}

/**
 * Get current suggested params for transactions
 */
export async function getSuggestedParams() {
  try {
    const params = await algodClient.getTransactionParams().do();
    return params;
  } catch (error) {
    console.error('Error fetching suggested params:', error);
    throw error;
  }
}

/**
 * Send a signed transaction
 */
export async function sendTransaction(signedTxn: Uint8Array): Promise<string> {
  try {
    const response = await algodClient.sendRawTransaction(signedTxn).do();
    return response.txid;
  } catch (error) {
    console.error('Error sending transaction:', error);
    throw error;
  }
}

/**
 * Wait for transaction confirmation
 */
export async function waitForConfirmation(txId: string, maxRounds: number = 1000): Promise<Record<string, any>> {
  try {
    const response = await algosdk.waitForConfirmation(algodClient, txId, maxRounds);
    return response;
  } catch (error) {
    console.error('Error waiting for confirmation:', error);
    throw error;
  }
}

/**
 * Convert microALGOs to ALGOs
 */
export function microAlgosToAlgos(microAlgos: number): number {
  return microAlgos / 1_000_000;
}

/**
 * Convert ALGOs to microALGOs
 */
export function algosToMicroAlgos(algos: number): number {
  return Math.round(algos * 1_000_000);
}
