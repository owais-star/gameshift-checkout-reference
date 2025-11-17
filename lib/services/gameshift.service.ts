import gameShiftSdk from '@api/gameshift';
import axios from 'axios';
import { gameshiftConfig } from '@/config/gameshift.config';
import { ApiError } from '@/lib/utils/ApiError';

export interface ItemDetails {
  name: string;
  description: string;
  imageUrl: string;
  collectionId: string;
  attributes: Array<{
    traitType: string;
    value: string;
  }>;
}

export interface CreatePaymentParams {
  userId: string; // Gameshift referenceId
  itemId: string;
  currencyId: 'USDC' | 'USD' | 'SOL';
  paymentMethod: 'crypto' | 'card';
  itemDetails: ItemDetails;
  price: string;
}

export interface PaymentResponse {
  id: string;
  checkoutUrl: string;
  status: string;
}

/**
 * Create a payment session for card payments (USD)
 * This uses Gameshift's checkout API which supports both card and crypto
 */
export async function createCardPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const response = await gameShiftSdk.paymentController_checkout(
      {
        price: {
          currencyId: 'USD', // Use USD for card payments
          naturalAmount: params.price,
        },
        title: params.itemDetails.name,
        description: params.itemDetails.description,
        quantity: 1,
        buyerId: params.userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return {
      id: String(response.data.id || ''),
      checkoutUrl: String(response.data.checkoutUrl || ''),
      status: String(response.data.status || 'PENDING'),
    };
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

/**
 * Create a payment session for USDC crypto payments
 * NOTE: Gameshift's checkout API routes USDC payments through Coinflow.
 * There is no direct USDC transfer API that bypasses Coinflow in Gameshift.
 * 
 * If you need direct USDC transfers without Coinflow, you would need to:
 * 1. Use Solana's SPL token transfer directly (not through Gameshift)
 * 2. Monitor the blockchain for incoming USDC transfers
 * 3. Mint assets after confirming payment on-chain
 * 
 * This function uses Gameshift's checkout which includes Coinflow for USDC.
 */
export async function createUSDCryptoPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const response = await gameShiftSdk.paymentController_checkout(
      {
        price: {
          currencyId: 'USDC', // USDC on Solana
          naturalAmount: params.price,
        },
        title: params.itemDetails.name,
        description: params.itemDetails.description,
        quantity: 1,
        buyerId: params.userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return {
      id: String(response.data.id || ''),
      checkoutUrl: String(response.data.checkoutUrl || ''),
      status: String(response.data.status || 'PENDING'),
    };
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

/**
 * Get developer wallet address for direct USDC transfers
 * This can be used if you want to accept direct USDC payments
 * outside of Gameshift's checkout system
 */
export async function getDeveloperWalletAddress(): Promise<string> {
  try {
    // Note: Gameshift doesn't expose a direct API for this
    // You would need to get this from your Gameshift dashboard
    // or use your own Solana wallet address
    throw new ApiError(501, 'Direct wallet address retrieval not available via API. Use your Gameshift dashboard or configure your wallet address.');
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, 'Failed to get developer wallet address');
  }
}

/**
 * Create a payment session for SOL crypto payments
 * This uses the unique-assets endpoint which auto-mints on payment
 */
export async function createSOLPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers: {
        'x-api-key': gameshiftConfig.apiKey,
        'Content-Type': 'application/json',
      },
    });

    const response = await axiosInstance.post('/nx/payments/unique-assets', {
      details: {
        name: params.itemDetails.name,
        description: params.itemDetails.description,
        imageUrl: params.itemDetails.imageUrl,
        collectionId: params.itemDetails.collectionId,
        attributes: params.itemDetails.attributes,
      },
      price: {
        currencyId: 'SOL',
        naturalAmount: params.price,
      },
      destinationUserReferenceId: params.userId,
    });

    return {
      id: String(response.data.id || ''),
      checkoutUrl: String(response.data.checkoutUrl || ''),
      status: String(response.data.status || 'PENDING'),
    };
  } catch (error: any) {
    if (error.response) {
      throw new ApiError(
        error.response.status,
        error.response.data?.message || 'Failed to create SOL payment'
      );
    }
    throw error;
  }
}

/**
 * Main function to create payment based on method
 */
export async function createPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  if (params.paymentMethod === 'card') {
    return createCardPayment(params);
  } else if (params.currencyId === 'USDC') {
    return createUSDCryptoPayment(params);
  } else if (params.currencyId === 'SOL') {
    return createSOLPayment(params);
  } else {
    throw new ApiError(400, `Unsupported currency: ${params.currencyId}`);
  }
}

/**
 * Register a new user with Gameshift
 */
export async function createUser(
  referenceId: string,
  email: string,
  externalWalletAddress?: string
): Promise<any> {
  try {
    const response = await gameShiftSdk.projectUserController_create(
      {
        referenceId,
        email,
        ...(externalWalletAddress && { externalWalletAddress }),
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return response.data;
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

/**
 * Mint an asset to a user after payment completion
 */
export async function mintAssetToUser(
  userId: string,
  itemDetails: ItemDetails
): Promise<any> {
  try {
    const response = await gameShiftSdk.assetController_createAsset(
      {
        details: {
          name: itemDetails.name,
          description: itemDetails.description,
          imageUrl: itemDetails.imageUrl,
          collectionId: itemDetails.collectionId,
          attributes: itemDetails.attributes,
        } as any,
        destinationUserReferenceId: userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return response.data;
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

