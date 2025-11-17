/**
 * User model and database operations
 */

import { getCollection } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  email: string;
  gameshiftReferenceId: string;
  gameshiftWalletAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSession {
  _id?: ObjectId;
  userId: ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * Create or update a user
 */
export async function upsertUser(
  email: string,
  gameshiftReferenceId: string,
  gameshiftWalletAddress?: string
): Promise<User> {
  const collection = await getCollection<User>('users');
  
  const user: User = {
    email,
    gameshiftReferenceId,
    gameshiftWalletAddress,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await collection.findOneAndUpdate(
    { gameshiftReferenceId },
    {
      $set: {
        email: user.email,
        gameshiftReferenceId: user.gameshiftReferenceId,
        gameshiftWalletAddress: user.gameshiftWalletAddress,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  return result as User;
}

/**
 * Get user by Gameshift reference ID
 */
export async function getUserByGameshiftReferenceId(
  gameshiftReferenceId: string
): Promise<User | null> {
  const collection = await getCollection<User>('users');
  return collection.findOne({ gameshiftReferenceId });
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const collection = await getCollection<User>('users');
  return collection.findOne({ email });
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<User | null> {
  const collection = await getCollection<User>('users');
  return collection.findOne({ _id: new ObjectId(userId) });
}

/**
 * Update user's Gameshift wallet address
 */
export async function updateUserWalletAddress(
  gameshiftReferenceId: string,
  walletAddress: string
): Promise<void> {
  const collection = await getCollection<User>('users');
  await collection.updateOne(
    { gameshiftReferenceId },
    {
      $set: {
        gameshiftWalletAddress: walletAddress,
        updatedAt: new Date(),
      },
    }
  );
}

