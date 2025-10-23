"use client";
import { useState, useEffect } from 'react';
import { NEAR } from '@near-js/tokens';
import { useConnectWallet } from '../hooks/useConnectWallet';

interface SendDepositRequest {
  senderAccount: string;
  depositAddress: string;
  depositAmount: string;
}

interface SendDepositResponse {
  success: boolean;
  data?: {
    transactionHash: string;
    transactionUrl: string;
    amount: string;
    from: string;
    to: string;
  };
  error?: string;
  message?: string;
}

interface DepositComponentProps {
  onDepositSent?: (response: SendDepositResponse) => void;
  quoteData?: any;
}

export default function DepositComponent({ onDepositSent, quoteData }: DepositComponentProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [depositResponse, setDepositResponse] = useState<SendDepositResponse | null>(null);
  const [walletConnected, setWalletConnected] = useState(false);

  const { state: walletState, signIn, signOut, sendTransaction } = useConnectWallet();

  const [formData, setFormData] = useState<SendDepositRequest>({
    senderAccount: '',
    depositAddress: '',
    depositAmount: NEAR.toUnits('0.001').toString(),
  });

  const [userAmount, setUserAmount] = useState('0.001');

  // Update sender account when wallet connects
  useEffect(() => {
    if (walletState.address) {
      setFormData(prev => ({
        ...prev,
        senderAccount: walletState.address!
      }));
      setWalletConnected(true);
    } else {
      setWalletConnected(false);
    }
  }, [walletState.address]);

  // Auto-fill deposit address and amount from quote data
  useEffect(() => {
    if (quoteData?.depositAddress) {
      setFormData(prev => ({
        ...prev,
        depositAddress: quoteData.depositAddress
      }));
    }
    
    if (quoteData?.amountIn) {
      // Use the exact amount from the quote
      const quoteAmount = quoteData.amountIn;
      setFormData(prev => ({
        ...prev,
        depositAmount: quoteAmount
      }));
      
      // Also update the user-friendly display amount
      try {
        const formattedAmount = NEAR.fromUnits(quoteAmount);
        setUserAmount(formattedAmount);
      } catch (error) {
        console.error('Error formatting amount:', error);
        // Fallback to raw amount if conversion fails
        setUserAmount(quoteAmount);
      }
    }
  }, [quoteData]);

  const handleInputChange = (field: keyof SendDepositRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAmountChange = (value: string) => {
    setUserAmount(value);
    try {
      const convertedAmount = NEAR.toUnits(value).toString();
      setFormData(prev => ({
        ...prev,
        depositAmount: convertedAmount
      }));
    } catch (error) {
      console.error('Invalid amount format:', error);
    }
  };

  const sendDeposit = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!walletConnected || !walletState.address) {
        setError('Please connect your wallet first');
        return;
      }

      const transaction = {
        receiverId: formData.depositAddress,
        actions: [{
          type: 'Transfer',
          params: {
            deposit: formData.depositAmount
          }
        }]
      };

      const result = await sendTransaction({
        id: 'near' as any,
        tx: [transaction]
      });

      const successResponse: SendDepositResponse = {
        success: true,
        data: {
          transactionHash: Array.isArray(result) ? result[0].transaction.hash : result,
          transactionUrl: `https://nearblocks.io/txns/${Array.isArray(result) ? result[0].transaction.hash : result}`,
          amount: formData.depositAmount,
          from: formData.senderAccount,
          to: formData.depositAddress
        }
      };

      setDepositResponse(successResponse);
      onDepositSent?.(successResponse);
    } catch (err) {
      setError('Error sending deposit');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendDeposit();
  };

  const handleWalletConnect = async () => {
    try {
      await signIn({ id: 'near' as any });
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      setError('Failed to connect wallet');
    }
  };

  const handleWalletDisconnect = async () => {
    try {
      await signOut({ id: 'near' as any });
    } catch (error) {
      console.error('Failed to disconnect wallet:', error);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm">
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-xl font-semibold text-black dark:text-white">
          Send Deposit
        </h2>
        
        {/* Wallet Connection Status */}
        <div className="flex items-center space-x-4">
          {walletConnected ? (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">
                Connected: {walletState.displayAddress}
              </span>
              <button
                onClick={handleWalletDisconnect}
                className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 dark:bg-red-900 dark:text-red-300 dark:hover:bg-red-800"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleWalletConnect}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Sender Account */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Sender Account
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.senderAccount}
              onChange={(e) => handleInputChange('senderAccount', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-black dark:text-white ${
                walletConnected 
                  ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20' 
                  : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800'
              }`}
              placeholder={walletConnected ? "Connected wallet address" : "Connect wallet or enter address"}
              required
            />
            {walletConnected && (
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
            )}
          </div>
          {!walletConnected && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Connect your wallet to automatically fill this field
            </p>
          )}
        </div>

        {/* Deposit Address */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Deposit Address
          </label>
          <input
            type="text"
            value={formData.depositAddress}
            onChange={(e) => handleInputChange('depositAddress', e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
            placeholder="84e2dc2b3a7d866c6e8fead3dfd296bc9e6abcf8eeec295e8c29b099bf21fbc7"
            required
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Deposit address from your quote response
          </p>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Amount (NEAR)
            {quoteData?.amountIn && (
              <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                (Auto-filled from quote)
              </span>
            )}
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.000001"
              min="0"
              value={userAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-black dark:text-white ${
                quoteData?.amountIn 
                  ? 'border-green-300 dark:border-green-600 bg-green-50 dark:bg-green-900/20' 
                  : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800'
              }`}
              placeholder="0.001"
              required
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">NEAR</span>
            </div>
            {quoteData?.amountIn && (
              <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
            )}
          </div>
          {quoteData?.amountIn ? (
            <p className="text-xs text-green-600 dark:text-green-400 mt-1">
              ✓ Amount automatically set from quote ({userAmount} NEAR)
            </p>
          ) : (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Amount to send (e.g., 0.001 for 0.001 NEAR)
            </p>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4">
          {!walletConnected ? (
            <div className="text-center py-4">
              <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                Connect your wallet to send deposits
              </p>
              <button
                onClick={handleWalletConnect}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Connect Wallet
              </button>
            </div>
          ) : (
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 dark:bg-red-500 dark:hover:bg-red-600"
            >
              {loading ? 'Signing & Sending...' : 'Sign & Send Deposit'}
            </button>
          )}
        </div>
      </form>

      {/* Transaction Results */}
      {loading && (
        <div className="mt-6 text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600 mx-auto mb-2"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Sending deposit...</p>
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {depositResponse && depositResponse.success && (
        <div className="mt-6 space-y-4">
          <div className="bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-4">
            <p className="text-green-800 dark:text-green-200 font-medium">Deposit Sent Successfully!</p>
          </div>
          
          <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4 space-y-3">
            <div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Transaction Hash:</span>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 font-mono break-all">
                {depositResponse.data?.transactionHash}
              </p>
            </div>
            
            <div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Amount:</span>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {depositResponse.data?.amount} NEAR
              </p>
            </div>
            
            <div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">From:</span>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                {depositResponse.data?.from}
              </p>
            </div>
            
            <div>
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">To:</span>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 font-mono break-all">
                {depositResponse.data?.to}
              </p>
            </div>
            
            <div className="pt-2">
              <a
                href={depositResponse.data?.transactionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                View Transaction on NEAR Explorer
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
