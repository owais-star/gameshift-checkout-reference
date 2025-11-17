import axios from 'axios';
import { gameshiftConfig } from '@/config/gameshift.config';
import { ApiError } from '@/lib/utils/ApiError';

export interface OffChainInventory {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  currentQuantity: number;
  maxQuantity?: number;
}

export interface CreateOffChainInventoryParams {
  name: string;
  description?: string;
  imageUrl: string;
  maxQuantity: number;
}

export interface SKU {
  id: string;
  name: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
  inventory: {
    type: 'OffChainAsset';
    id: string;
  };
}

export interface CreateSKUParams {
  name: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
  inventory: {
    type: 'OffChainAsset';
    id: string;
  };
}

export interface PurchaseSKUParams {
  quantity: number;
  userReferenceId: string;
  initiatorEmail?: string;
}

export interface PurchaseResponse {
  id: string;
  consentUrl: string;
  checkoutUrl: string;
  paymentId?: string;
}

/**
 * Create off-chain asset inventory
 * POST /nx/storefront/inventory/OffChainAsset
 */
export async function createOffChainInventory(
  params: CreateOffChainInventoryParams,
  storefrontClientApiKey: string
): Promise<OffChainInventory> {
  try {
    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers: {
        'x-api-key': gameshiftConfig.apiKey,
        'x-storefront-client-api-key': storefrontClientApiKey,
        'Content-Type': 'application/json',
      },
    });

    const response = await axiosInstance.post('/nx/storefront/inventory/OffChainAsset', {
      name: params.name,
      description: params.description,
      imageUrl: params.imageUrl,
      maxQuantity: params.maxQuantity,
    });

    return response.data;
  } catch (error: any) {
    if (error.response) {
      const errorMessage = error.response.data?.message || 
                          error.response.data?.error ||
                          'Failed to create off-chain inventory';
      throw new ApiError(
        error.response.status,
        errorMessage
      );
    }
    throw error;
  }
}

/**
 * Create a SKU (Stock Keeping Unit) for the storefront
 * POST /nx/storefront/skus
 */
export async function createSKU(params: CreateSKUParams): Promise<SKU> {
  try {
    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers: {
        'x-api-key': gameshiftConfig.apiKey,
        'Content-Type': 'application/json',
      },
    });

    const response = await axiosInstance.post('/nx/storefront/skus', {
      name: params.name,
      price: params.price,
      inventory: params.inventory,
    });

    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new ApiError(
        error.response.status,
        error.response.data?.message || 'Failed to create SKU'
      );
    }
    throw error;
  }
}

/**
 * Purchase a SKU (creates a payment)
 * POST /internal/storefront/skus/{skuId}/purchase
 * 
 * NOTE: Purchase functionality requires the /internal endpoint (not /nx).
 * This is by design for security. The /nx/storefront endpoints do NOT support purchases.
 * 
 * This creates a payment and returns a checkout URL for crypto payment
 */
export async function purchaseSKU(
  skuId: string,
  params: PurchaseSKUParams,
  storefrontClientApiKey: string
): Promise<PurchaseResponse> {
  try {
    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers: {
        'x-api-key': gameshiftConfig.apiKey,
        'x-storefront-client-api-key': storefrontClientApiKey,
        'Content-Type': 'application/json',
      },
    });

    const response = await axiosInstance.post(
      `/internal/storefront/skus/${skuId}/purchase`,
      {
        quantity: params.quantity,
        userReferenceId: params.userReferenceId,
        ...(params.initiatorEmail && { initiatorEmail: params.initiatorEmail }),
      }
    );

    // The response may have consentUrl or checkoutUrl
    return {
      id: response.data.id || response.data.paymentId,
      consentUrl: response.data.consentUrl || response.data.checkoutUrl,
      checkoutUrl: response.data.checkoutUrl || response.data.consentUrl,
      paymentId: response.data.paymentId || response.data.id,
    };
  } catch (error: any) {
    if (error.response) {
      throw new ApiError(
        error.response.status,
        error.response.data?.message || 'Failed to purchase SKU'
      );
    }
    throw error;
  }
}

/**
 * Get inventory status
 * GET /nx/storefront/inventory/OffChainAsset/{inventoryId}
 * 
 * Note: This endpoint may require x-storefront-client-api-key header
 */
export async function getInventoryStatus(
  inventoryId: string,
  storefrontClientApiKey?: string
): Promise<OffChainInventory> {
  try {
    const headers: Record<string, string> = {
      'x-api-key': gameshiftConfig.apiKey,
      'Content-Type': 'application/json',
    };

    // Add storefront client API key if provided
    if (storefrontClientApiKey) {
      headers['x-storefront-client-api-key'] = storefrontClientApiKey;
    }

    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers,
    });

    const response = await axiosInstance.get(
      `/nx/storefront/inventory/OffChainAsset/${inventoryId}`
    );

    return response.data;
  } catch (error: any) {
    if (error.response) {
      // If 404, the inventory might not exist or was deleted
      if (error.response.status === 404) {
        throw new ApiError(
          404,
          `Inventory not found: ${inventoryId}. It may have been deleted or the ID is incorrect.`
        );
      }
      throw new ApiError(
        error.response.status,
        error.response.data?.message || 'Failed to get inventory status'
      );
    }
    throw error;
  }
}

