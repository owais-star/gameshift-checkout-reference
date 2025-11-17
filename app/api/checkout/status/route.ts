import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getPurchasesByUserId } from '@/lib/models/Purchase';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Get user's purchases, sorted by most recent first
    const purchases = await getPurchasesByUserId(session.userId);

    if (!purchases || purchases.length === 0) {
      return NextResponse.json(
        { error: 'No active payment found' },
        { status: 404 }
      );
    }

    // Get the most recent purchase (first in the sorted list)
    const latestPurchase = purchases[0];

    return NextResponse.json({
      status: latestPurchase.status,
      paymentId: latestPurchase.paymentId,
    });
  } catch (error: any) {
    console.error('Error getting payment status:', error);
    return NextResponse.json(
      { error: 'Failed to get payment status' },
      { status: 500 }
    );
  }
}

