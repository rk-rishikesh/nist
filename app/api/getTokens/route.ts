import { NextResponse } from 'next/server';
import { OneClickService } from '@defuse-protocol/one-click-sdk-typescript';

/**
 *  Step 1: Get Available Tokens
 *
 *  This endpoint doesn't require JWT authentication.
 *  It returns a list of all supported tokens across different blockchains.
 * 
 *  API Response is in an array of available tokens in the following format:
 *   {
 *     "blockchain": "arbitrum",
 *     "symbol": "USDC",
 *     "assetId": "arb-0xaf88d065e77c8cc2239327c5edb3a432268e5831.omft.near",
 *     "contractAddress": "0xaf88d065e77c8cc2239327c5edb3a432268e5831"
 *   }
 * 
 */

export async function GET() {
  try {
    console.log('Fetching available tokens...');

    // Fetch supported tokens from 1-Click API `/tokens` endpoint
    const tokens = await OneClickService.getTokens();

    console.log(`Found ${tokens.length} available tokens`);

    return NextResponse.json({
      success: true,
      data: tokens,
      count: tokens.length
    });
  } catch (error) {
    console.error('Error fetching tokens:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch tokens',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
