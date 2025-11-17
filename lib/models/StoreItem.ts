/**
 * Store Item model for tracking items available for purchase
 * Used for USD card payments (not using storefront SKUs)
 */

import { getCollection } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

export interface StoreItem {
  _id?: ObjectId;
  itemId: string; // Unique identifier (e.g., 'power-up-pack')
  name: string;
  description?: string;
  imageUrl?: string;
  price: {
    USD: string;
    USDC: string;
  };
  inventoryId?: string; // Link to Gameshift inventory if exists
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create or update a store item
 */
export async function upsertStoreItem(item: Omit<StoreItem, '_id' | 'createdAt' | 'updatedAt'>): Promise<StoreItem> {
  const collection = await getCollection<StoreItem>('storeItems');
  
  const storeItem: StoreItem = {
    ...item,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await collection.findOneAndUpdate(
    { itemId: item.itemId },
    {
      $set: {
        ...item,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  return result as StoreItem;
}

/**
 * Get store item by ID
 */
export async function getStoreItemById(itemId: string): Promise<StoreItem | null> {
  const collection = await getCollection<StoreItem>('storeItems');
  return collection.findOne({ itemId });
}

/**
 * Get all store items
 */
export async function getAllStoreItems(): Promise<StoreItem[]> {
  const collection = await getCollection<StoreItem>('storeItems');
  return collection.find({}).sort({ createdAt: -1 }).toArray();
}

