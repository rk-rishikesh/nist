"use client";
import { useState, useEffect } from 'react';
import { useConnectWallet } from '../hooks/useConnectWallet';
import { NEAR } from '@near-js/tokens';

interface QuoteRequest {
  dry: boolean;
  senderAddress: string;
  recipientAddress: string;
  originAsset: string;
  destinationAsset: string;
  amount: string;
  slippageTolerance: number;
  swapType: 'EXACT_INPUT' | 'EXACT_OUTPUT';
  depositType: 'ORIGIN_CHAIN' | 'INTENTS';
  refundType: 'ORIGIN_CHAIN' | 'INTENTS';
  recipientType: 'DESTINATION_CHAIN' | 'INTENTS';
  referral: string;
}

interface QuoteResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

interface QuoteComponentProps {
  onQuoteReceived?: (quote: any) => void;
  selectedOriginToken?: any;
  selectedDestinationToken?: any;
}

export default function QuoteComponent({ 
  onQuoteReceived, 
  selectedOriginToken, 
  selectedDestinationToken 
}: QuoteComponentProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quoteResponse, setQuoteResponse] = useState<QuoteResponse | null>(null);
  const [walletConnected, setWalletConnected] = useState(false);
  const [originChain, setOriginChain] = useState<string>('');
  const [destinationChain, setDestinationChain] = useState<string>('');

  const { state: walletState, signIn, signOut } = useConnectWallet();

  const [userAmount, setUserAmount] = useState('0.5');

  const [formData, setFormData] = useState<QuoteRequest>({
    dry: false,
    senderAddress: '',
    recipientAddress: '',
    originAsset: selectedOriginToken?.assetId || 'nep141:wrap.near',
    destinationAsset: selectedDestinationToken?.assetId || 'nep141:arb-0x912ce59144191c1204e64559fe8253a0e49e6548.omft.near',
    amount: NEAR.toUnits('0.5').toString(),
    slippageTolerance: 100,
    swapType: 'EXACT_INPUT',
    depositType: 'ORIGIN_CHAIN',
    refundType: 'ORIGIN_CHAIN',
    recipientType: 'INTENTS', // Default to INTENTS for same-chain swaps
    referral: 'referral'
  });

  // Update sender address when wallet connects
  useEffect(() => {
    if (walletState.address) {
      setFormData(prev => ({
        ...prev,
        senderAddress: walletState.address!
      }));
      setWalletConnected(true);
    } else {
      setWalletConnected(false);
    }
  }, [walletState.address]);

  // Update assets and chains when tokens are selected
  useEffect(() => {
    if (selectedOriginToken) {
      setFormData(prev => ({
        ...prev,
        originAsset: selectedOriginToken.assetId
      }));
      setOriginChain(selectedOriginToken.blockchain);
    }
  }, [selectedOriginToken]);

  useEffect(() => {
    if (selectedDestinationToken) {
      setFormData(prev => ({
        ...prev,
        destinationAsset: selectedDestinationToken.assetId
      }));
      setDestinationChain(selectedDestinationToken.blockchain);
    }
  }, [selectedDestinationToken]);

  const handleInputChange = (field: keyof QuoteRequest, value: string | number | boolean) => {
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
        amount: convertedAmount
      }));
    } catch (error) {
      console.error('Invalid amount format:', error);
    }
  };

  const fetchQuote = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if this is a same-chain or cross-chain swap using chain states
      const isSameChain = originChain && destinationChain && originChain === destinationChain;
      
      // Automatically set the correct recipientType based on chain detection
      const updatedFormData = {
        ...formData,
        recipientType: isSameChain ? 'INTENTS' : 'DESTINATION_CHAIN'
      };
      
      // For cross-chain swaps, validate that recipient is different from sender
      if (!isSameChain && formData.senderAddress && formData.recipientAddress && 
          formData.senderAddress === formData.recipientAddress) {
        setError('For cross-chain swaps, recipient address must be different from sender address');
        return;
      }

      // Validate that recipient address is provided
      if (!formData.recipientAddress) {
        setError('Please enter a recipient address on the destination chain');
        return;
      }

      const response = await fetch('/api/getQuote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedFormData),
      });

      const data: QuoteResponse = await response.json();

      if (data.success) {
        setQuoteResponse(data);
        onQuoteReceived?.(data.data);
      } else {
        setError(data.message || 'Failed to fetch quote');
      }
    } catch (err) {
      setError('Error fetching quote');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchQuote();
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
          Get Quote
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
        {/* Sender Address */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Sender Address
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.senderAddress}
              onChange={(e) => handleInputChange('senderAddress', e.target.value)}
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

        {/* Recipient Address */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Recipient Address
          </label>
          <input
            type="text"
            value={formData.recipientAddress}
            onChange={(e) => handleInputChange('recipientAddress', e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
            placeholder={originChain && destinationChain && originChain === destinationChain
              ? "your-account.near (same chain)" 
              : "0x1234... (destination chain address)"}
            required
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {originChain && destinationChain && originChain === destinationChain
              ? `Enter the ${originChain} account where you want to receive the swapped tokens (can be same as sender for same-chain swaps)`
              : "Enter the destination address where you want to receive the swapped tokens (e.g., Ethereum address for ARB tokens)"
            }
          </p>
        </div>

        {/* Origin Asset */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Origin Asset
            {originChain && (
              <span className="ml-2 text-xs text-blue-600 dark:text-blue-400">
                ({originChain})
              </span>
            )}
          </label>
          <input
            type="text"
            value={formData.originAsset}
            onChange={(e) => handleInputChange('originAsset', e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
            required
          />
        </div>

        {/* Destination Asset */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Destination Asset
            {destinationChain && (
              <span className="ml-2 text-xs text-blue-600 dark:text-blue-400">
                ({destinationChain})
              </span>
            )}
          </label>
          <input
            type="text"
            value={formData.destinationAsset}
            onChange={(e) => handleInputChange('destinationAsset', e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
            required
          />
        </div>

        {/* Chain Comparison Indicator */}
        {originChain && destinationChain && (
          <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Swap Type:
              </span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                originChain === destinationChain
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
              }`}>
                {originChain === destinationChain ? 'Same-Chain Swap' : 'Cross-Chain Swap'}
              </span>
            </div>
            <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {originChain} → {destinationChain}
            </div>
          </div>
        )}

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Amount (NEAR)
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.000001"
              min="0"
              value={userAmount}
              onChange={(e) => handleAmountChange(e.target.value)}
              className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
              placeholder="0.5"
              required
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className="text-sm text-zinc-500 dark:text-zinc-400">NEAR</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {loading ? 'Getting Quote...' : 'Get Quote'}
          </button>
        </div>
      </form>

      {/* Quote Results */}
      {loading && (
        <div className="mt-6 text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Fetching quote...</p>
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {quoteResponse && quoteResponse.success && (
        <div className="mt-6 space-y-4">
          <div className="bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-4">
            <p className="text-green-800 dark:text-green-200 font-medium">Quote Retrieved Successfully!</p>
          </div>

          <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4">
            <h3 className="font-medium text-black dark:text-white mb-2">Quote Data:</h3>
            <pre className="text-xs text-zinc-700 dark:text-zinc-300 overflow-auto max-h-48">
              {JSON.stringify(quoteResponse.data, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
