import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/utils/webhook-verification';
import { updatePurchaseStatus, getPurchaseByPaymentId } from '@/lib/models/Purchase';
import { getUserByGameshiftReferenceId } from '@/lib/models/User';

export async function POST(request: NextRequest) {
  try {
    // Get raw body for signature verification
    const body = await request.json();

    // Verify webhook signature
    const headers = {
      'webhook-signature': request.headers.get('webhook-signature') || '',
      'webhook-id': request.headers.get('webhook-id') || '',
      'webhook-timestamp': request.headers.get('webhook-timestamp') || '',
    };

    const reqForVerification = {
      headers,
      body,
    };

    // For development: you can temporarily disable signature verification
    // by setting SKIP_WEBHOOK_VERIFICATION=true in .env.local
    const skipVerification = process.env.SKIP_WEBHOOK_VERIFICATION === 'true';
    
    if (!skipVerification) {
      const isValid = verifyWebhookSignature(reqForVerification);
      if (!isValid) {
        console.error('Webhook signature verification failed');
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 401 }
        );
      }
    } else {
      console.warn('⚠️  Webhook signature verification is DISABLED (development only)');
    }

    const { type, data } = body;

    // Handle different payment event types
    switch (type) {
      case 'payment.initiated':
        await handlePaymentInitiated(data);
        break;
      case 'payment.completed':
        await handlePaymentCompleted(data);
        break;
      case 'payment.failed':
        await handlePaymentFailed(data);
        break;
      default:
        console.log(`Unhandled webhook type: ${type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

async function handlePaymentInitiated(data: any) {
  const purchase = await getPurchaseByPaymentId(data.paymentId);
  if (purchase) {
    await updatePurchaseStatus(data.paymentId, 'PENDING');
    console.log('Payment initiated:', data.paymentId);
  }
}

async function handlePaymentCompleted(data: any) {
  console.log('Handling payment.completed webhook:', {
    paymentId: data.paymentId,
    paymentType: data.paymentType,
    data: JSON.stringify(data, null, 2),
  });

  // Try to find purchase by paymentId
  let purchase = await getPurchaseByPaymentId(data.paymentId);
  
  // If not found, try to find by Gameshift reference ID and payment type
  if (!purchase && data.userReferenceId) {
    const { getPurchasesByGameshiftReferenceId } = await import('@/lib/models/Purchase');
    const userPurchases = await getPurchasesByGameshiftReferenceId(data.userReferenceId);
    // Find the most recent pending purchase of the same type
    purchase = userPurchases
      .filter(p => p.status === 'PENDING' && p.paymentType === (data.paymentType || 'StorefrontPurchase'))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
    
    if (purchase) {
      console.log(`Found purchase by user reference: ${purchase._id}`);
      // Update the paymentId if it was missing
      if (!purchase.paymentId || purchase.paymentId.startsWith('pending-')) {
        const { getCollection } = await import('@/lib/db/mongodb');
        const collection = await getCollection('purchases');
        await collection.updateOne(
          { _id: purchase._id },
          { $set: { paymentId: data.paymentId } }
        );
      }
    }
  }

  if (!purchase) {
    console.error(`Purchase not found for paymentId: ${data.paymentId}`);
    console.error('Available data:', JSON.stringify(data, null, 2));
    return;
  }

  // Update purchase status to completed
  await updatePurchaseStatus(data.paymentId, 'COMPLETED');

  // Update purchase with payment details if available
  if (data.monetaryAmount) {
    // Could update amount and currency from webhook data
    console.log('Payment details:', data.monetaryAmount);
  }

  console.log('Payment completed and purchase updated:', {
    purchaseId: purchase._id?.toString(),
    paymentId: data.paymentId,
  });
}

async function handlePaymentFailed(data: any) {
  const purchase = await getPurchaseByPaymentId(data.paymentId);
  if (purchase) {
    await updatePurchaseStatus(data.paymentId, 'FAILED');
    console.log('Payment failed:', data.paymentId, data.message);
  }
}

