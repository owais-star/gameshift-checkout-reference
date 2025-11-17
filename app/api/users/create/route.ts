import { NextRequest, NextResponse } from 'next/server';
import { createUser } from '@/lib/services/gameshift.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { referenceId, email, externalWalletAddress } = body;

    if (!referenceId || !email) {
      return NextResponse.json(
        { error: 'referenceId and email are required' },
        { status: 400 }
      );
    }

    // Create user in Gameshift
    const user = await createUser(referenceId, email, externalWalletAddress);

    return NextResponse.json({
      success: true,
      user: {
        referenceId: user.referenceId || referenceId,
        email: user.email || email,
      },
    });
  } catch (error: any) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to create user',
      },
      { status: error.statusCode || 500 }
    );
  }
}

