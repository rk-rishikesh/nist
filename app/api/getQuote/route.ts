import { NextRequest, NextResponse } from 'next/server';
import { OpenAPI, OneClickService, QuoteRequest } from '@defuse-protocol/one-click-sdk-typescript';
import { NEAR } from '@near-js/tokens';

/**
 *  Step 2: Get Quote
 *
 *  This endpoint retrieves a quote for cross-chain token swaps.
 *  It calculates the expected output and fees for a given swap configuration.
 *  Will provide a quote and unique deposit address to send the funds to.
 * 
 */

// Initialize the API client
OpenAPI.BASE = 'https://1click.chaindefuser.com';
OpenAPI.TOKEN = process.env.ONE_CLICK_JWT;

interface QuoteRequestBody {
  dry?: boolean;
  senderAddress: string;
  recipientAddress: string;
  originAsset: string;
  destinationAsset: string;
  amount: string;
  slippageTolerance?: number;
  swapType?: 'EXACT_INPUT' | 'EXACT_OUTPUT';
  depositType?: 'ORIGIN_CHAIN' | 'INTENTS';
  refundType?: 'ORIGIN_CHAIN' | 'INTENTS';
  recipientType?: 'DESTINATION_CHAIN' | 'INTENTS';
  referral?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: QuoteRequestBody = await request.json();
    
    // Validate required fields
    const {
      dry = false,
      senderAddress,
      recipientAddress,
      originAsset,
      destinationAsset,
      amount,
      slippageTolerance = 100,
      swapType = 'EXACT_INPUT',
      depositType = 'ORIGIN_CHAIN',
      refundType = 'ORIGIN_CHAIN',
      recipientType = 'DESTINATION_CHAIN',
      referral = 'referral'
    } = body;

    if (!senderAddress || !recipientAddress || !originAsset || !destinationAsset || !amount) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
          message: 'senderAddress, recipientAddress, originAsset, destinationAsset, and amount are required'
        },
        { status: 400 }
      );
    }

    const quoteRequest: QuoteRequest = {
      // Testing Mode : set to true for quote estimation / testing, false for actual execution
      dry, 
      
      // Swap execution type
      swapType: QuoteRequest.swapType[swapType],
      
      // Maximum acceptable slippage as basis points (100 = 1.00%)
      slippageTolerance, 
      
      // Source token identifier
      originAsset,
      
      // Type of deposit address
      depositType: QuoteRequest.depositType[depositType],
      
      // Target token identifier
      destinationAsset,
      
      // Amount to swap (in token's smallest unit/decimals)
      amount,
      
      // Address to receive refunds if swap fails
      refundTo: senderAddress, 
      
      // Type of refund address
      refundType: QuoteRequest.refundType[refundType],
      
      // Final recipient address for the swapped tokens
      recipient: recipientAddress, 
      
      // Type of recipient address
      recipientType: QuoteRequest.recipientType[recipientType],
      
      // Quote expiration timestamp in ISO format (3 minutes from now)
      deadline: new Date(Date.now() + 3 * 60 * 1000).toISOString(), 
      
      // Referral identifier for fee sharing/tracking
      referral,
      
      // Maximum time to wait for quote response in milliseconds
      quoteWaitingTimeMs: 3000,
    };

    console.log('Fetching quote with request:', quoteRequest);

    // Fetch quote from 1-Click API `/quote` endpoint
    const quote = await OneClickService.getQuote(quoteRequest);

    return NextResponse.json({
      success: true,
      data: quote
    });

  } catch (error) {
    console.error('Error fetching quote:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch quote',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
