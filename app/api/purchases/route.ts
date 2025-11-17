import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getPurchasesByUserId } from '@/lib/models/Purchase';

/**
 * Get user's purchases
 */
export async function GET() {
  try {
    const session = await getSession();
    
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const purchases = await getPurchasesByUserId(session.userId);

    console.log(`Found ${purchases.length} purchases for user ${session.userId}`);

    return NextResponse.json({
      purchases: purchases.map((p) => ({
        id: p._id?.toString(),
        itemId: p.itemId,
        itemName: p.itemName,
        skuId: p.skuId,
        skuName: p.skuName,
        paymentId: p.paymentId,
        paymentType: p.paymentType,
        currencyId: p.currencyId,
        amount: p.amount,
        status: p.status,
        quantity: p.quantity,
        createdAt: p.createdAt,
        completedAt: p.completedAt,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching purchases:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch purchases' },
      { status: 500 }
    );
  }
}

