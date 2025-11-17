import { NextRequest, NextResponse } from 'next/server';
import { createCardPayment } from '@/lib/services/gameshift.service';
import { getSession } from '@/lib/auth/session';
import { getUserById } from '@/lib/models/User';
import { getStoreItemById } from '@/lib/models/StoreItem';
import { createPurchase } from '@/lib/models/Purchase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemId, itemName, price } = body;

    if (!itemId || !price) {
      return NextResponse.json(
        { error: 'itemId and price are required' },
        { status: 400 }
      );
    }

    // Check authentication
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Get user from database
    const user = await getUserById(session.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get store item details (for USD card payments)
    const storeItem = await getStoreItemById(itemId);
    const itemNameToUse = itemName || storeItem?.name || 'Item';

    // Create payment session using regular checkout API (for USD card)
    const payment = await createCardPayment({
      userId: user.gameshiftReferenceId,
      itemId,
      currencyId: 'USD',
      paymentMethod: 'card',
      itemDetails: {
        name: itemNameToUse,
        description: storeItem?.description || 'Off-chain asset purchase',
        imageUrl: storeItem?.imageUrl || '',
        collectionId: undefined,
        attributes: [],
      },
      price: price,
    });

    // Create purchase record in database
    const purchase = await createPurchase({
      userId: user._id!,
      gameshiftReferenceId: user.gameshiftReferenceId,
      itemId,
      itemName: itemNameToUse,
      paymentId: payment.id,
      paymentType: 'Generic',
      currencyId: 'USD',
      amount: price,
      status: 'PENDING',
      quantity: 1,
    });

    return NextResponse.json({
      paymentId: payment.id,
      checkoutUrl: payment.checkoutUrl,
      status: payment.status,
      purchaseId: purchase._id?.toString(),
    });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to create checkout session',
      },
      { status: error.statusCode || 500 }
    );
  }
}

