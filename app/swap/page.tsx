"use client";
import { useState } from 'react';
import TokensComponent from '../components/TokensComponent';
import QuoteComponent from '../components/QuoteComponent';
import DepositComponent from '../components/DepositComponent';
import StatusComponent from '../components/StatusComponent';

interface Token {
  blockchain: string;
  symbol: string;
  assetId: string;
  contractAddress: string;
}

export default function SwapPage() {
  const [selectedOriginToken, setSelectedOriginToken] = useState<Token | null>(null);
  const [selectedDestinationToken, setSelectedDestinationToken] = useState<Token | null>(null);
  const [quoteData, setQuoteData] = useState<any>(null);
  const [depositResponse, setDepositResponse] = useState<any>(null);
  const [statusData, setStatusData] = useState<any>(null);
  const [activeStep, setActiveStep] = useState<'tokens' | 'quote' | 'deposit' | 'status'>('tokens');

  const handleOriginTokenSelect = (token: Token) => {
    setSelectedOriginToken(token);
  };

  const handleDestinationTokenSelect = (token: Token) => {
    setSelectedDestinationToken(token);
  };

  const handleQuoteReceived = (quote: any) => {
    setQuoteData(quote);
    setActiveStep('deposit');
  };

  const handleDepositSent = (response: any) => {
    setDepositResponse(response);
    setActiveStep('status');
  };

  const handleStatusChecked = (status: any) => {
    setStatusData(status);
  };

  const resetFlow = () => {
    setSelectedOriginToken(null);
    setSelectedDestinationToken(null);
    setQuoteData(null);
    setDepositResponse(null);
    setStatusData(null);
    setActiveStep('tokens');
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-black dark:text-white mb-2">
                NEAR Intents Swap
              </h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">
                Complete cross-chain token swap workflow
              </p>
            </div>
            
            <button
              onClick={resetFlow}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 dark:bg-gray-500 dark:hover:bg-gray-600"
            >
              Reset Flow
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mb-8">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              activeStep === 'tokens' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                activeStep === 'tokens' ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium ${
                activeStep === 'tokens' ? 'text-blue-800 dark:text-blue-200' : 'text-gray-600 dark:text-gray-400'
              }`}>
                Select Tokens
              </span>
            </div>

            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              activeStep === 'quote' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                activeStep === 'quote' ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>
                2
              </div>
              <span className={`text-sm font-medium ${
                activeStep === 'quote' ? 'text-blue-800 dark:text-blue-200' : 'text-gray-600 dark:text-gray-400'
              }`}>
                Get Quote
              </span>
            </div>

            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              activeStep === 'deposit' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                activeStep === 'deposit' ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>
                3
              </div>
              <span className={`text-sm font-medium ${
                activeStep === 'deposit' ? 'text-blue-800 dark:text-blue-200' : 'text-gray-600 dark:text-gray-400'
              }`}>
                Send Deposit
              </span>
            </div>

            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
              activeStep === 'status' ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-gray-800'
            }`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                activeStep === 'status' ? 'bg-blue-600 text-white' : 'bg-gray-400 text-white'
              }`}>
                4
              </div>
              <span className={`text-sm font-medium ${
                activeStep === 'status' ? 'text-blue-800 dark:text-blue-200' : 'text-gray-600 dark:text-gray-400'
              }`}>
                Check Status
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Column - Tokens and Quote */}
          <div className="space-y-8">
            {/* Tokens Selection */}
            <div>
              <div className="flex space-x-4 mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-black dark:text-white mb-2">Origin Token</h3>
                  <TokensComponent 
                    onTokenSelect={handleOriginTokenSelect}
                    selectedToken={selectedOriginToken}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-black dark:text-white mb-2">Destination Token</h3>
                  <TokensComponent 
                    onTokenSelect={handleDestinationTokenSelect}
                    selectedToken={selectedDestinationToken}
                  />
                </div>
              </div>
            </div>

            {/* Quote Component */}
            <QuoteComponent
              onQuoteReceived={handleQuoteReceived}
              selectedOriginToken={selectedOriginToken}
              selectedDestinationToken={selectedDestinationToken}
            />
          </div>

          {/* Right Column - Deposit and Status */}
          <div className="space-y-8">
            {/* Deposit Component */}
            <DepositComponent
              onDepositSent={handleDepositSent}
              quoteData={quoteData}
            />

            {/* Status Component */}
            <StatusComponent
              depositAddress={depositResponse?.data?.to || quoteData?.depositAddress}
              onStatusChecked={handleStatusChecked}
            />
          </div>
        </div>

        {/* Flow Summary */}
        {(quoteData || depositResponse || statusData) && (
          <div className="mt-8 bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg p-6">
            <h3 className="text-lg font-medium text-blue-800 dark:text-blue-200 mb-4">
              Flow Summary
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quoteData && (
                <div className="bg-white dark:bg-zinc-800 rounded-lg p-4">
                  <h4 className="font-medium text-black dark:text-white mb-2">Quote Received</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Quote ID: {quoteData.id || 'N/A'}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Deposit Address: {quoteData.depositAddress ? 
                      `${quoteData.depositAddress.slice(0, 8)}...${quoteData.depositAddress.slice(-8)}` : 
                      'N/A'
                    }
                  </p>
                </div>
              )}

              {depositResponse && (
                <div className="bg-white dark:bg-zinc-800 rounded-lg p-4">
                  <h4 className="font-medium text-black dark:text-white mb-2">Deposit Sent</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Transaction: {depositResponse.data?.transactionHash ? 
                      `${depositResponse.data.transactionHash.slice(0, 8)}...${depositResponse.data.transactionHash.slice(-8)}` : 
                      'N/A'
                    }
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Amount: {depositResponse.data?.amount || 'N/A'} NEAR
                  </p>
                </div>
              )}

              {statusData && (
                <div className="bg-white dark:bg-zinc-800 rounded-lg p-4">
                  <h4 className="font-medium text-black dark:text-white mb-2">Status Checked</h4>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Status: <span className={`px-2 py-1 rounded text-xs ${
                      statusData.status === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                      statusData.status === 'REFUNDED' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {statusData.status}
                    </span>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    Last Check: {new Date().toLocaleTimeString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-700 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                Complete Swap Workflow
              </h3>
              <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                <ul className="list-disc list-inside space-y-1">
                  <li>Select origin and destination tokens from available options</li>
                  <li>Get a quote for your cross-chain swap</li>
                  <li>Send deposit to execute the swap</li>
                  <li>Monitor the status until completion</li>
                  <li>All transactions are secured by your NEAR wallet</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
