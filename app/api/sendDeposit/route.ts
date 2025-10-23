import { NextRequest, NextResponse } from 'next/server';
import { NEAR } from '@near-js/tokens';
import { connect, keyStores, KeyPair } from 'near-api-js';

/**
 *  Step 3: Send Deposit to Quote Address
 *
 *  This process sends $NEAR tokens to the `depositAddress`
 * 
 *  It's important to note that although this example uses $NEAR, you can send any token on any 
 *  supported network by the 1-Click API. No NEAR account is required to use 1Click API.
 * 
 *  For example, if you use $ARB `assetId` as the `originAsset` in the quote, you will get an $ARB `depositAddress`
 *  in the quote response. You can then send $ARB to this `depositAddress` on Arbitrum to execute the swap.
 * 
 */

interface SendDepositRequestBody {
  senderAccount: string;
  senderPrivateKey: string;
  depositAddress: string;
  depositAmount: string;
}

async function getAccount(senderAccount: string, senderPrivateKey: string) {
  const keyStore = new keyStores.InMemoryKeyStore();
  const keyPair = KeyPair.fromString(senderPrivateKey);
  await keyStore.setKey('mainnet', senderAccount, keyPair);

  const near = await connect({
    networkId: 'mainnet',
    nodeUrl: 'https://rpc.mainnet.near.org',
    keyStore,
  });

  return await near.account(senderAccount);
}

export async function POST(request: NextRequest) {
  try {
    const body: SendDepositRequestBody = await request.json();
    
    // Validate required fields
    const {
      senderAccount,
      senderPrivateKey,
      depositAddress,
      depositAmount
    } = body;

    if (!senderAccount || !senderPrivateKey || !depositAddress || !depositAmount) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields',
          message: 'senderAccount, senderPrivateKey, depositAddress, and depositAmount are required'
        },
        { status: 400 }
      );
    }

    console.log('Sending deposit with params:', {
      senderAccount,
      depositAddress,
      depositAmount
    });

    // Get NEAR account
    const account = await getAccount(senderAccount, senderPrivateKey);
    
    // Send tokens to deposit address
    const result = await account.transfer({
      token: NEAR,
      amount: depositAmount,
      receiverId: depositAddress,
    });

    console.log('Deposit transaction result:', result);

    return NextResponse.json({
      success: true,
      data: {
        transactionHash: result.transaction.hash,
        transactionUrl: `https://nearblocks.io/txns/${result.transaction.hash}`,
        amount: depositAmount,
        from: senderAccount,
        to: depositAddress
      }
    });

  } catch (error) {
    console.error('Error sending deposit:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to send deposit',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}