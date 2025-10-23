"use client";
import { useState } from 'react';

interface StatusComponentProps {
  depositAddress?: string;
  onStatusChecked?: (status: any) => void;
}

export default function StatusComponent({ depositAddress, onStatusChecked }: StatusComponentProps) {
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusData, setStatusData] = useState<any>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [inputDepositAddress, setInputDepositAddress] = useState(depositAddress || '');

  const checkStatus = async () => {
    const addressToCheck = inputDepositAddress || depositAddress;
    
    if (!addressToCheck) {
      setStatusError('Please enter a deposit address first');
      return;
    }

    try {
      setStatusLoading(true);
      setStatusError(null);
      
      const response = await fetch('/api/checkStatus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          depositAddress: addressToCheck
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setStatusData(data.data);
        onStatusChecked?.(data.data);
      } else {
        setStatusError(data.message || 'Failed to check status');
      }
    } catch (err) {
      setStatusError('Error checking status');
      console.error('Error:', err);
    } finally {
      setStatusLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'REFUNDED':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return '✅';
      case 'REFUNDED':
        return '❌';
      case 'PENDING':
        return '⏳';
      default:
        return '❓';
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-black dark:text-white mb-6">
        Check Swap Status
      </h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Deposit Address
          </label>
          <input
            type="text"
            value={inputDepositAddress}
            onChange={(e) => setInputDepositAddress(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-black dark:text-white"
            placeholder="Enter deposit address to check status"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Enter the deposit address to check swap execution status
          </p>
        </div>

        <button
          onClick={checkStatus}
          disabled={statusLoading || !inputDepositAddress}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
        >
          {statusLoading ? 'Checking Status...' : 'Check Status'}
        </button>

        {statusError && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg p-4">
            <p className="text-red-800 dark:text-red-200">{statusError}</p>
          </div>
        )}

        {statusData && (
          <div className="space-y-4">
            <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4">
              <h3 className="font-medium text-black dark:text-white mb-3">Status Information:</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Status:</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(statusData.status)}`}>
                    {getStatusIcon(statusData.status)} {statusData.status}
                  </span>
                </div>
                
                {statusData.transactionHash && (
                  <div>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Transaction Hash:</span>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 font-mono break-all mt-1">
                      {statusData.transactionHash}
                    </p>
                  </div>
                )}
                
                {statusData.amount && (
                  <div>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Amount:</span>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                      {statusData.amount}
                    </p>
                  </div>
                )}

                {statusData.recipient && (
                  <div>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Recipient:</span>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 font-mono break-all mt-1">
                      {statusData.recipient}
                    </p>
                  </div>
                )}

                {statusData.executionTime && (
                  <div>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Execution Time:</span>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                      {new Date(statusData.executionTime).toLocaleString()}
                    </p>
                  </div>
                )}

                {statusData.error && (
                  <div>
                    <span className="text-sm font-medium text-red-700 dark:text-red-300">Error:</span>
                    <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                      {statusData.error}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Additional Status Details */}
            {statusData.details && (
              <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-4">
                <h3 className="font-medium text-black dark:text-white mb-2">Additional Details:</h3>
                <pre className="text-xs text-zinc-700 dark:text-zinc-300 overflow-auto max-h-32">
                  {JSON.stringify(statusData.details, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}

        {!statusLoading && !statusError && !statusData && (
          <div className="text-center py-8">
            <p className="text-zinc-600 dark:text-zinc-400">
              Enter a deposit address and click "Check Status" to see the swap status
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
