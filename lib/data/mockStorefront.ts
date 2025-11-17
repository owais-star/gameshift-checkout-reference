// Mock storefront data for demonstration
// In production, this would come from your database

import { OffChainInventory, SKU } from '@/lib/services/storefront.service';

// Mock inventories
export const mockInventories: Record<string, OffChainInventory> = {};

// Mock SKUs
export const mockSKUs: Record<string, SKU> = {};

export function createMockInventory(inventory: OffChainInventory): void {
  mockInventories[inventory.id] = inventory;
}

export function getMockInventory(inventoryId: string): OffChainInventory | undefined {
  return mockInventories[inventoryId];
}

export function createMockSKU(sku: SKU): void {
  mockSKUs[sku.id] = sku;
}

export function getMockSKU(skuId: string): SKU | undefined {
  return mockSKUs[skuId];
}

