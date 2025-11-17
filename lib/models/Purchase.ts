/**
 * Purchase model and database operations
 */

import { getCollection } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

export interface Purchase {
  _id?: ObjectId;
  userId: ObjectId;
  gameshiftReferenceId: string;
  
  // For USD payments (Generic) - using regular checkout
  itemId?: string;
  itemName?: string;
  
  // For USDC payments (StorefrontPurchase) - using storefront
  skuId?: string;
  skuName?: string;
  
  paymentId: string;
  paymentType: 'StorefrontPurchase' | 'Generic' | 'AssetMint';
  currencyId: string;
  amount: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  quantity: number;
  createdAt: Date;
  completedAt?: Date;
}

/**
 * Create a purchase record
 */
export async function createPurchase(purchase: Omit<Purchase, '_id' | 'createdAt'>): Promise<Purchase> {
  const collection = await getCollection<Purchase>('purchases');
  
  const newPurchase: Purchase = {
    ...purchase,
    createdAt: new Date(),
  };

  const result = await collection.insertOne(newPurchase);
  return { ...newPurchase, _id: result.insertedId };
}

/**
 * Update purchase status
 */
export async function updatePurchaseStatus(
  paymentId: string,
  status: Purchase['status']
): Promise<void> {
  const collection = await getCollection<Purchase>('purchases');
  
  const update: any = {
    status,
    updatedAt: new Date(),
  };

  if (status === 'COMPLETED') {
    update.completedAt = new Date();
  }

  await collection.updateOne(
    { paymentId },
    { $set: update }
  );
}

/**
 * Get purchases by user ID
 */
export async function getPurchasesByUserId(userId: string): Promise<Purchase[]> {
  const collection = await getCollection<Purchase>('purchases');
  return collection
    .find({ userId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Get purchases by Gameshift reference ID
 */
export async function getPurchasesByGameshiftReferenceId(
  gameshiftReferenceId: string
): Promise<Purchase[]> {
  const collection = await getCollection<Purchase>('purchases');
  return collection
    .find({ gameshiftReferenceId })
    .sort({ createdAt: -1 })
    .toArray();
}

/**
 * Get purchase by payment ID
 */
export async function getPurchaseByPaymentId(paymentId: string): Promise<Purchase | null> {
  const collection = await getCollection<Purchase>('purchases');
  return collection.findOne({ paymentId });
}

