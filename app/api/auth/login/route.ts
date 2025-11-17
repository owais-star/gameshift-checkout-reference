import { NextRequest, NextResponse } from 'next/server';
import { createUser, getUserByGameshiftReferenceId } from '@/lib/services/gameshift.service';
import { upsertUser } from '@/lib/models/User';
import { setSession } from '@/lib/auth/session';

/**
 * Login endpoint
 * Creates or retrieves user from Gameshift and stores in database
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, referenceId, walletAddress } = body;

    if (!email || !referenceId) {
      return NextResponse.json(
        { error: 'email and referenceId are required' },
        { status: 400 }
      );
    }

    // Check if user exists in Gameshift, create if not
    let gameshiftUser;
    try {
      // Try to get user from Gameshift
      // Note: You might need to use Gameshift's user lookup API here
      // For now, we'll create the user if they don't exist
      gameshiftUser = await createUser(referenceId, email, walletAddress);
    } catch (error: any) {
      // User might already exist, that's okay
      console.log('User might already exist in Gameshift:', error.message);
    }

    // Store/update user in our database
    const user = await upsertUser(
      email,
      referenceId,
      walletAddress || gameshiftUser?.walletAddress
    );

    // Create session
    await setSession({
      userId: user._id!.toString(),
      email: user.email,
      gameshiftReferenceId: user.gameshiftReferenceId,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user._id?.toString(),
        email: user.email,
        gameshiftReferenceId: user.gameshiftReferenceId,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Login failed',
      },
      { status: 500 }
    );
  }
}

