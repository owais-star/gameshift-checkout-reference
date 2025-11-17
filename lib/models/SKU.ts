/**
 * SKU model for caching SKU data
 */

import { getCollection } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

export interface SKU {
  _id?: ObjectId;
  gameshiftSkuId: string;
  name: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
  inventoryId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Store SKU in database (cache)
 */
export async function storeSKU(sku: Omit<SKU, '_id' | 'createdAt' | 'updatedAt'>): Promise<SKU> {
  const collection = await getCollection<SKU>('skus');
  
  const result = await collection.findOneAndUpdate(
    { gameshiftSkuId: sku.gameshiftSkuId },
    {
      $set: {
        name: sku.name,
        price: sku.price,
        inventoryId: sku.inventoryId,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after' }
  );
  
  return result.value as SKU;
}

/**
 * Get SKU by Gameshift SKU ID
 */
export async function getSKUById(gameshiftSkuId: string): Promise<SKU | null> {
  const collection = await getCollection<SKU>('skus');
  return collection.findOne({ gameshiftSkuId });
}

/**
 * Get all SKUs
 */
export async function getAllSKUs(): Promise<SKU[]> {
  const collection = await getCollection<SKU>('skus');
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

/**
 * Delete SKU by Gameshift SKU ID
 */
export async function deleteSKU(gameshiftSkuId: string): Promise<void> {
  const collection = await getCollection<SKU>('skus');
  await collection.deleteOne({ gameshiftSkuId });
}

/**
 * Delete SKUs by inventory ID (useful for cleanup)
 */
export async function deleteSKUsByInventoryId(inventoryId: string): Promise<number> {
  const collection = await getCollection<SKU>('skus');
  const result = await collection.deleteMany({ inventoryId });
  return result.deletedCount;
}
