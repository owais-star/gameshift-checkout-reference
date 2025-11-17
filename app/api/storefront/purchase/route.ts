import { NextRequest, NextResponse } from 'next/server';
import { purchaseSKU } from '@/lib/services/storefront.service';
import { getSession } from '@/lib/auth/session';
import { getUserById } from '@/lib/models/User';
import { createPurchase } from '@/lib/models/Purchase';
import { getSKUById } from '@/lib/models/SKU';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { skuId, quantity, initiatorEmail } = body;

    if (!skuId || !quantity) {
      return NextResponse.json(
        { error: 'skuId and quantity are required' },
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

    const storefrontClientApiKey = process.env.GAMESHIFT_STOREFRONT_CLIENT_API_KEY;
    if (!storefrontClientApiKey) {
      return NextResponse.json(
        { error: 'GAMESHIFT_STOREFRONT_CLIENT_API_KEY is not configured' },
        { status: 500 }
      );
    }

    // Get SKU details (we'll need to fetch this or store it)
    // For now, we'll get it from the purchase response
    const purchaseQuantity = parseInt(quantity, 10);

    // Purchase SKU (creates payment)
    const purchase = await purchaseSKU(
      skuId,
      {
        quantity: purchaseQuantity,
        userReferenceId: user.gameshiftReferenceId,
        initiatorEmail: initiatorEmail || user.email,
      },
      storefrontClientApiKey
    );

    // Get SKU details for purchase record
    const sku = await getSKUById(skuId);
    const skuName = sku?.name || 'Item';
    const skuPrice = sku?.price?.naturalAmount || '0.1';

    // Store purchase record in database
    // Note: purchase.paymentId might be in purchase.id for storefront purchases
    const paymentId = purchase.paymentId || purchase.id;
    
    if (!paymentId) {
      console.error('No paymentId returned from purchaseSKU:', purchase);
      // Still create purchase record with a placeholder ID
    }
    
    // Always create purchase record, even if paymentId is missing
    const purchaseRecord = await createPurchase({
      userId: user._id!,
      gameshiftReferenceId: user.gameshiftReferenceId,
      skuId,
      skuName,
      paymentId: paymentId || `pending-${Date.now()}`, // Use placeholder if missing
      paymentType: 'StorefrontPurchase',
      currencyId: sku?.price?.currencyId || 'USDC', // Get from SKU or default to USDC
      amount: skuPrice,
      status: 'PENDING',
      quantity: purchaseQuantity,
    });
    
    console.log('Purchase record created:', {
      purchaseId: purchaseRecord._id?.toString(),
      paymentId: paymentId || 'missing',
      skuId,
      skuName,
    });

    return NextResponse.json({
      purchaseId: purchase.id,
      paymentId: purchase.paymentId,
      checkoutUrl: purchase.checkoutUrl,
      consentUrl: purchase.consentUrl,
    });
  } catch (error: any) {
    console.error('Error purchasing SKU:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to purchase SKU',
      },
      { status: error.statusCode || 500 }
    );
  }
}

