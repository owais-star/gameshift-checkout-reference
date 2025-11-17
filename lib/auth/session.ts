/**
 * Session management utilities
 * Simple JWT-based session for demo purposes
 */

import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const SESSION_COOKIE_NAME = 'gameshift-session';

export interface SessionData {
  userId: string;
  email: string;
  gameshiftReferenceId: string;
}

/**
 * Create a session token
 */
export function createSession(data: SessionData): string {
  return jwt.sign(data, JWT_SECRET, {
    expiresIn: '7d', // 7 days
  });
}

/**
 * Verify and decode session token
 */
export function verifySession(token: string): SessionData | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as SessionData;
    return decoded;
  } catch (error) {
    return null;
  }
}

/**
 * Get session from cookies (server-side)
 */
export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  
  if (!token) {
    return null;
  }

  return verifySession(token);
}

/**
 * Set session cookie (server-side)
 */
export async function setSession(data: SessionData): Promise<void> {
  const token = createSession(data);
  const cookieStore = await cookies();
  
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });
}

/**
 * Clear session (server-side)
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Get session from request (client-side helper)
 */
export function getSessionFromClient(): SessionData | null {
  if (typeof window === 'undefined') {
    return null;
  }

  // Get token from cookie
  const cookies = document.cookie.split(';');
  const sessionCookie = cookies.find((c) => c.trim().startsWith(`${SESSION_COOKIE_NAME}=`));
  
  if (!sessionCookie) {
    return null;
  }

  const token = sessionCookie.split('=')[1];
  return verifySession(token);
}

