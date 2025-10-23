"use client";
import { useState, useEffect } from 'react';

interface Token {
  blockchain: string;
  symbol: string;
  assetId: string;
  contractAddress: string;
}

interface ApiResponse {
  success: boolean;
  data: Token[];
  count: number;
}

interface TokensComponentProps {
  onTokenSelect?: (token: Token) => void;
  selectedToken?: Token | null;
}

export default function TokensComponent({ onTokenSelect, selectedToken }: TokensComponentProps) {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBlockchain, setSelectedBlockchain] = useState<string>('all');

  useEffect(() => {
    const fetchTokens = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/getTokens');
        const data: ApiResponse = await response.json();

        if (data.success) {
          setTokens(data.data);
        } else {
          setError('Failed to fetch tokens');
        }
      } catch (err) {
        setError('Error fetching tokens');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTokens();
  }, []);

  const tokensByBlockchain = tokens.reduce((acc, token) => {
    if (!acc[token.blockchain]) {
      acc[token.blockchain] = [];
    }
    acc[token.blockchain].push(token);
    return acc;
  }, {} as Record<string, Token[]>);

  const blockchains = Object.keys(tokensByBlockchain);
  const filteredTokens = selectedBlockchain === 'all' 
    ? tokens 
    : tokensByBlockchain[selectedBlockchain] || [];

  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-black dark:text-white mb-6">
          Available Tokens
        </h2>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Loading tokens...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-black dark:text-white mb-6">
          Available Tokens
        </h2>
        <div className="text-center py-8">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-black dark:text-white">
          Available Tokens
        </h2>
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          {tokens.length} tokens
        </span>
      </div>

      {/* Blockchain Filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Filter by Blockchain
        </label>
        <select
          value={selectedBlockchain}
          onChange={(e) => setSelectedBlockchain(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
        >
          <option value="all">All Blockchains</option>
          {blockchains.map((blockchain) => (
            <option key={blockchain} value={blockchain}>
              {blockchain} ({tokensByBlockchain[blockchain]?.length || 0})
            </option>
          ))}
        </select>
      </div>

      {/* Tokens Grid */}
      <div className="max-h-96 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTokens.map((token, index) => (
            <div
              key={`${token.assetId}-${index}`}
              onClick={() => onTokenSelect?.(token)}
              className={`border rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${
                selectedToken?.assetId === token.assetId
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-lg font-medium text-black dark:text-white">
                  {token.symbol}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
                  {token.blockchain}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400">Asset ID:</span>
                  <p className="text-zinc-700 dark:text-zinc-300 font-mono break-all">
                    {token.assetId}
                  </p>
                </div>

                {token.contractAddress && (
                  <div>
                    <span className="text-zinc-500 dark:text-zinc-400">Contract:</span>
                    <p className="text-zinc-700 dark:text-zinc-300 font-mono break-all">
                      {token.contractAddress}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedToken && (
        <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-200">
            <strong>Selected:</strong> {selectedToken.symbol} ({selectedToken.blockchain})
          </p>
        </div>
      )}
    </div>
  );
}
