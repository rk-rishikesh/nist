import { NextRequest, NextResponse } from 'next/server';
import { OneClickService } from '@defuse-protocol/one-click-sdk-typescript';

/**
 *  Step 4: Check Status of Intent
 *
 *  This endpoint checks the status of an intent after deposit is sent
 *  It returns the current execution status of the swap
 * 
 */

interface CheckStatusRequestBody {
  depositAddress: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckStatusRequestBody = await request.json();
    
    // Validate required fields
    const { depositAddress } = body;

    if (!depositAddress) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
          message: 'depositAddress is required'
        },
        { status: 400 }
      );
    }

    console.log('Checking status for deposit address:', depositAddress);

    // Check execution status from 1-Click API
    const statusResponse = await OneClickService.getExecutionStatus(depositAddress);

    console.log('Status response:', statusResponse);

    return NextResponse.json({
      success: true,
      data: statusResponse
    });

  } catch (error) {
    console.error('Error checking status:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to check status',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
