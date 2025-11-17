# Gameshift Checkout Flow - TypeScript Implementation Guide

This guide provides a generic TypeScript implementation for integrating Gameshift checkout with both crypto (USDC on Solana) and card payment options.

---

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Frontend Implementation](#frontend-implementation)
4. [Backend Implementation](#backend-implementation)
5. [Payment Method Selection](#payment-method-selection)
6. [Webhook Handling](#webhook-handling)
7. [Complete Example](#complete-example)

---

## Overview

Gameshift provides a unified checkout system that supports:
- **Crypto Payments**: USDC on Solana (and other supported cryptocurrencies)
- **Card Payments**: Credit/debit cards via Stripe integration

The checkout flow:
1. User selects an item to purchase
2. User chooses payment method (Crypto or Card)
3. Backend creates a payment session via Gameshift API
4. Frontend displays checkout URL in WebView/iframe
5. User completes payment on Gameshift checkout page
6. Gameshift sends webhook to your backend
7. Backend processes payment completion and mints asset

---

## Prerequisites

### Install Dependencies

```bash
npm install @api/gameshift axios
npm install --save-dev @types/node
```

### Gameshift Configuration

```typescript
// config/gameshift.config.ts
export const gameshiftConfig = {
  apiKey: process.env.GAMESHIFT_API_KEY!,
  baseUrl: process.env.GAMESHIFT_BASE_URL || 'https://api.gameshift.dev',
  webhookSecret: process.env.GAMESHIFT_WEBHOOK_SECRET!,
};
```

---

## Frontend Implementation

### 1. Payment Method Selection Component

```typescript
// components/PaymentMethodSelector.tsx
import React, { useState } from 'react';

type PaymentMethod = 'crypto' | 'card';

interface PaymentMethodSelectorProps {
  itemId: string;
  itemName: string;
  onPaymentInitiated: (checkoutUrl: string) => void;
  onError: (error: string) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  itemId,
  itemName,
  onPaymentInitiated,
  onError,
}) => {
  const [loading, setLoading] = useState(false);

  const handlePaymentMethod = async (method: PaymentMethod) => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`, // Your auth token
        },
        body: JSON.stringify({
          itemId,
          currencyId: 'USDC', // For crypto, use 'USDC'. For card, use 'USD'
          paymentMethod: method, // 'crypto' or 'card'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment session');
      }

      const data = await response.json();
      onPaymentInitiated(data.checkoutUrl);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-method-selector">
      <h3>Choose Payment Method</h3>
      <button
        onClick={() => handlePaymentMethod('crypto')}
        disabled={loading}
        className="btn-crypto"
      >
        Pay with USDC (Crypto)
      </button>
      <button
        onClick={() => handlePaymentMethod('card')}
        disabled={loading}
        className="btn-card"
      >
        Pay with Card
      </button>
    </div>
  );
};
```

### 2. Checkout WebView Component

```typescript
// components/CheckoutWebView.tsx
import React, { useEffect, useRef } from 'react';

interface CheckoutWebViewProps {
  checkoutUrl: string;
  onPaymentComplete: () => void;
  onPaymentFailed: (error: string) => void;
  onClose: () => void;
}

export const CheckoutWebView: React.FC<CheckoutWebViewProps> = ({
  checkoutUrl,
  onPaymentComplete,
  onPaymentFailed,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    // Listen for payment completion messages from Gameshift
    const handleMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (!event.origin.includes('gameshift.dev')) {
        return;
      }

      if (event.data.type === 'payment.completed') {
        onPaymentComplete();
      } else if (event.data.type === 'payment.failed') {
        onPaymentFailed(event.data.message || 'Payment failed');
      }
    };

    window.addEventListener('message', handleMessage);

    // Alternative: Poll for payment status via your backend
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/checkout/status', {
          headers: {
            'Authorization': `Bearer ${getAuthToken()}`,
          },
        });
        const data = await response.json();
        
        if (data.status === 'completed') {
          onPaymentComplete();
          clearInterval(pollInterval);
        } else if (data.status === 'failed') {
          onPaymentFailed(data.error || 'Payment failed');
          clearInterval(pollInterval);
        }
      } catch (error) {
        console.error('Error polling payment status:', error);
      }
    }, 2000); // Poll every 2 seconds

    return () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(pollInterval);
    };
  }, [checkoutUrl, onPaymentComplete, onPaymentFailed]);

  return (
    <div className="checkout-overlay">
      <div className="checkout-modal">
        <button onClick={onClose} className="close-btn">×</button>
        <iframe
          ref={iframeRef}
          src={checkoutUrl}
          className="checkout-iframe"
          allow="payment"
          title="Gameshift Checkout"
        />
      </div>
    </div>
  );
};
```

### 3. Complete Purchase Flow Component

```typescript
// components/PurchaseFlow.tsx
import React, { useState } from 'react';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { CheckoutWebView } from './CheckoutWebView';

interface PurchaseFlowProps {
  itemId: string;
  itemName: string;
  itemPrice: {
    USDC: string;
    USD: string;
  };
}

export const PurchaseFlow: React.FC<PurchaseFlowProps> = ({ itemId, itemName, itemPrice }) => {
  const [step, setStep] = useState<'select' | 'checkout' | 'complete'>('select');
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handlePaymentInitiated = (url: string) => {
    setCheckoutUrl(url);
    setStep('checkout');
  };

  const handlePaymentComplete = () => {
    setStep('complete');
    // Refresh user inventory, show success message, etc.
  };

  const handlePaymentFailed = (errorMessage: string) => {
    setError(errorMessage);
    setStep('select');
  };

  if (step === 'complete') {
    return (
      <div className="purchase-complete">
        <h2>Purchase Successful!</h2>
        <p>Your item has been added to your inventory.</p>
      </div>
    );
  }

  if (step === 'checkout') {
    return (
      <CheckoutWebView
        checkoutUrl={checkoutUrl}
        onPaymentComplete={handlePaymentComplete}
        onPaymentFailed={handlePaymentFailed}
        onClose={() => setStep('select')}
      />
    );
  }

  return (
    <div className="purchase-flow">
      {error && <div className="error-message">{error}</div>}
      <PaymentMethodSelector
        itemId={itemId}
        itemName={itemName}
        onPaymentInitiated={handlePaymentInitiated}
        onError={setError}
      />
    </div>
  );
};
```

---

## Backend Implementation

### 1. Gameshift Service

```typescript
// services/gameshift.service.ts
import gameShiftSdk from '@api/gameshift';
import axios from 'axios';
import { gameshiftConfig } from '../config/gameshift.config';
import { ApiError } from '../utils/ApiError';

export interface ItemDetails {
  name: string;
  description: string;
  imageUrl: string;
  collectionId: string;
  attributes: Array<{
    traitType: string;
    value: string;
  }>;
}

export interface CreatePaymentParams {
  userId: string; // Gameshift referenceId
  itemId: string;
  currencyId: 'USDC' | 'USD' | 'SOL';
  paymentMethod: 'crypto' | 'card';
  itemDetails: ItemDetails;
  price: string;
}

export interface PaymentResponse {
  id: string;
  checkoutUrl: string;
  status: string;
}

/**
 * Create a payment session for card payments (USD)
 * This uses Gameshift's checkout API which supports both card and crypto
 */
export async function createCardPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const response = await gameShiftSdk.paymentController_checkout(
      {
        price: {
          currencyId: 'USD', // Use USD for card payments
          naturalAmount: params.price,
        },
        title: params.itemDetails.name,
        description: params.itemDetails.description,
        quantity: 1,
        buyerId: params.userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return {
      id: response.data.id,
      checkoutUrl: response.data.checkoutUrl,
      status: response.data.status,
    };
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

/**
 * Create a payment session for USDC crypto payments
 * For crypto payments, you can use the same checkout API with USDC currencyId
 * Gameshift will show crypto wallet options in the checkout
 */
export async function createUSDCryptoPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const response = await gameShiftSdk.paymentController_checkout(
      {
        price: {
          currencyId: 'USDC', // USDC on Solana
          naturalAmount: params.price,
        },
        title: params.itemDetails.name,
        description: params.itemDetails.description,
        quantity: 1,
        buyerId: params.userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return {
      id: response.data.id,
      checkoutUrl: response.data.checkoutUrl,
      status: response.data.status,
    };
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}

/**
 * Create a payment session for SOL crypto payments
 * This uses the unique-assets endpoint which auto-mints on payment
 */
export async function createSOLPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  try {
    const axiosInstance = axios.create({
      baseURL: gameshiftConfig.baseUrl,
      headers: {
        'x-api-key': gameshiftConfig.apiKey,
        'Content-Type': 'application/json',
      },
    });

    const response = await axiosInstance.post('payments/unique-assets', {
      details: {
        name: params.itemDetails.name,
        description: params.itemDetails.description,
        imageUrl: params.itemDetails.imageUrl,
        collectionId: params.itemDetails.collectionId,
        attributes: params.itemDetails.attributes,
      },
      price: {
        currencyId: 'SOL',
        naturalAmount: params.price,
      },
      destinationUserReferenceId: params.userId,
    });

    return {
      id: response.data.id,
      checkoutUrl: response.data.checkoutUrl,
      status: response.data.status,
    };
  } catch (error: any) {
    if (error.response) {
      throw new ApiError(
        error.response.status,
        error.response.data?.message || 'Failed to create SOL payment'
      );
    }
    throw error;
  }
}

/**
 * Main function to create payment based on method
 */
export async function createPayment(params: CreatePaymentParams): Promise<PaymentResponse> {
  if (params.paymentMethod === 'card') {
    return createCardPayment(params);
  } else if (params.currencyId === 'USDC') {
    return createUSDCryptoPayment(params);
  } else if (params.currencyId === 'SOL') {
    return createSOLPayment(params);
  } else {
    throw new ApiError(400, `Unsupported currency: ${params.currencyId}`);
  }
}

/**
 * Mint an asset to a user after payment completion
 */
export async function mintAssetToUser(
  userId: string,
  itemDetails: ItemDetails
): Promise<any> {
  try {
    const response = await gameShiftSdk.assetController_createAsset(
      {
        details: itemDetails,
        destinationUserReferenceId: userId,
      },
      {
        'x-api-key': gameshiftConfig.apiKey,
      }
    );

    return response.data;
  } catch (error: any) {
    if (error.data) {
      throw new ApiError(error.data.statusCode, error.data.message);
    }
    throw error;
  }
}
```

### 2. Checkout Controller

```typescript
// controllers/checkout.controller.ts
import { Request, Response } from 'express';
import { createPayment } from '../services/gameshift.service';
import { getItemDetails } from '../services/item.service'; // Your item service
import { getUserByAuthId } from '../services/user.service'; // Your user service
import { createPaymentRecord, updatePaymentStatus } from '../services/payment.service';

export async function createCheckoutSession(req: Request, res: Response) {
  try {
    const { itemId, currencyId, paymentMethod } = req.body;
    const authUserId = req.user.id; // From your auth middleware

    // Get user's Gameshift referenceId
    const user = await getUserByAuthId(authUserId);
    if (!user.gameshiftReferenceId) {
      return res.status(400).json({ error: 'User not registered with Gameshift' });
    }

    // Get item details
    const item = await getItemDetails(itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    // Create payment session
    const payment = await createPayment({
      userId: user.gameshiftReferenceId,
      itemId,
      currencyId: currencyId as 'USDC' | 'USD',
      paymentMethod: paymentMethod as 'crypto' | 'card',
      itemDetails: {
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        collectionId: item.collectionId,
        attributes: item.attributes,
      },
      price: item.price[currencyId],
    });

    // Store payment record in database
    await createPaymentRecord({
      userId: authUserId,
      gameshiftPaymentId: payment.id,
      itemId,
      status: 'PENDING',
      checkoutUrl: payment.checkoutUrl,
      currencyId,
      paymentMethod,
      isAutoMinted: currencyId === 'SOL', // SOL auto-mints, others may not
    });

    res.json({
      paymentId: payment.id,
      checkoutUrl: payment.checkoutUrl,
      status: payment.status,
    });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    res.status(error.statusCode || 500).json({
      error: error.message || 'Failed to create checkout session',
    });
  }
}

export async function getPaymentStatus(req: Request, res: Response) {
  try {
    const authUserId = req.user.id;
    const payment = await getPaymentByUserId(authUserId); // Your payment service

    if (!payment) {
      return res.status(404).json({ error: 'No active payment found' });
    }

    res.json({
      status: payment.status,
      paymentId: payment.gameshiftPaymentId,
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to get payment status' });
  }
}
```

### 3. Payment Routes

```typescript
// routes/checkout.routes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { createCheckoutSession, getPaymentStatus } from '../controllers/checkout.controller';

const router = Router();

router.post('/checkout/create', authenticate, createCheckoutSession);
router.get('/checkout/status', authenticate, getPaymentStatus);

export default router;
```

---

## Payment Method Selection

### How to Prompt One Method Over Another

#### Option 1: Separate UI Buttons (Recommended)

```typescript
// Show two distinct buttons
<button onClick={() => handlePayment('crypto')}>
  Pay with USDC (Crypto Wallet)
</button>
<button onClick={() => handlePayment('card')}>
  Pay with Card
</button>
```

#### Option 2: Single Button with Dropdown

```typescript
<select onChange={(e) => setPaymentMethod(e.target.value)}>
  <option value="crypto">USDC (Crypto)</option>
  <option value="card">Credit/Debit Card</option>
</select>
<button onClick={() => handlePayment(paymentMethod)}>
  Proceed to Checkout
</button>
```

#### Option 3: Default with Option to Switch

```typescript
// Default to crypto, but allow switching
const [paymentMethod, setPaymentMethod] = useState<'crypto' | 'card'>('crypto');

<div>
  <label>
    <input
      type="radio"
      checked={paymentMethod === 'crypto'}
      onChange={() => setPaymentMethod('crypto')}
    />
    USDC (Crypto)
  </label>
  <label>
    <input
      type="radio"
      checked={paymentMethod === 'card'}
      onChange={() => setPaymentMethod('card')}
    />
    Card
  </label>
</div>
```

---

## Webhook Handling

### 1. Webhook Controller

```typescript
// controllers/webhook.controller.ts
import { Request, Response } from 'express';
import { verifyWebhookSignature } from '../utils/webhook-verification';
import { updatePaymentStatus, getPaymentByGameshiftId } from '../services/payment.service';
import { mintAssetToUser } from '../services/gameshift.service';
import { getItemDetails } from '../services/item.service';
import { sendSocketMessage } from '../services/socket.service';

export async function handlePaymentWebhook(req: Request, res: Response) {
  try {
    // Verify webhook signature
    const isValid = verifyWebhookSignature(req);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const { type, data } = req.body;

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

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}

async function handlePaymentInitiated(data: any) {
  const payment = await getPaymentByGameshiftId(data.paymentId);
  if (payment) {
    await updatePaymentStatus(payment.id, 'INITIATED');
    sendSocketMessage(payment.userId, 'paymentInitiated', {});
  }
}

async function handlePaymentCompleted(data: any) {
  const payment = await getPaymentByGameshiftId(data.paymentId);
  if (!payment) {
    console.error(`Payment not found: ${data.paymentId}`);
    return;
  }

  await updatePaymentStatus(payment.id, 'COMPLETED');

  // If not auto-minted, manually mint the asset
  if (!payment.isAutoMinted) {
    try {
      const item = await getItemDetails(payment.itemId);
      const user = await getUserByAuthId(payment.userId);
      
      await mintAssetToUser(user.gameshiftReferenceId, {
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        collectionId: item.collectionId,
        attributes: item.attributes,
      });
    } catch (error) {
      console.error('Error minting asset after payment:', error);
    }
  }

  // Notify user via socket
  sendSocketMessage(payment.userId, 'paymentComplete', {
    paymentId: payment.id,
    itemId: payment.itemId,
  });
}

async function handlePaymentFailed(data: any) {
  const payment = await getPaymentByGameshiftId(data.paymentId);
  if (payment) {
    await updatePaymentStatus(payment.id, 'FAILED');
    sendSocketMessage(payment.userId, 'paymentFailed', {
      error: data.message || 'Payment failed',
    });
  }
}
```

### 2. Webhook Verification

```typescript
// utils/webhook-verification.ts
import crypto from 'crypto';
import { gameshiftConfig } from '../config/gameshift.config';

export function verifyWebhookSignature(req: any): boolean {
  try {
    const signature = req.headers['webhook-signature'];
    const webhookId = req.headers['webhook-id'];
    const timestamp = req.headers['webhook-timestamp'];

    if (!signature || !webhookId || !timestamp) {
      return false;
    }

    const signedContent = `${webhookId}.${timestamp}.${JSON.stringify(req.body)}`;
    const expectedSignature = crypto
      .createHmac('sha256', gameshiftConfig.webhookSecret)
      .update(signedContent)
      .digest('base64');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
  } catch (error) {
    console.error('Webhook verification error:', error);
    return false;
  }
}
```

### 3. Webhook Routes

```typescript
// routes/webhook.routes.ts
import { Router } from 'express';
import { handlePaymentWebhook } from '../controllers/webhook.controller';

const router = Router();

// Webhooks don't need authentication, but verify signature
router.post('/webhooks/payments', handlePaymentWebhook);

export default router;
```

---

## Complete Example

### Full Integration Flow

```typescript
// Example: Complete purchase flow
async function purchaseItem(
  itemId: string,
  paymentMethod: 'crypto' | 'card'
) {
  try {
    // 1. Create checkout session
    const response = await fetch('/api/checkout/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        itemId,
        currencyId: paymentMethod === 'crypto' ? 'USDC' : 'USD',
        paymentMethod,
      }),
    });

    const { checkoutUrl, paymentId } = await response.json();

    // 2. Open checkout in WebView/iframe
    openCheckoutModal(checkoutUrl);

    // 3. Wait for payment completion (via webhook + socket or polling)
    await waitForPaymentCompletion(paymentId);

    // 4. Refresh user inventory
    await refreshUserInventory();

    return { success: true };
  } catch (error) {
    console.error('Purchase failed:', error);
    return { success: false, error };
  }
}
```

---

## Key Points

1. **Payment Method Selection**: Always pass `paymentMethod: 'crypto' | 'card'` to distinguish between methods
2. **Currency IDs**: 
   - Use `'USDC'` for crypto payments on Solana
   - Use `'USD'` for card payments
   - Use `'SOL'` for SOL crypto payments (if supported)
3. **Auto-minting**: SOL payments typically auto-mint. USDC may require manual minting after payment completion
4. **Webhook Security**: Always verify webhook signatures
5. **Checkout URL**: Display in WebView/iframe for best user experience
6. **Payment Status**: Poll backend or use WebSockets for real-time updates

---

## Testing Checklist

- [ ] Test crypto payment flow (USDC)
- [ ] Test card payment flow
- [ ] Verify webhook receives payment events
- [ ] Verify asset minting after payment
- [ ] Test payment failure handling
- [ ] Verify webhook signature validation
- [ ] Test concurrent payments
- [ ] Verify user inventory updates

---

## Additional Resources

- [Gameshift API Documentation](https://docs.gameshift.dev)
- [Gameshift SDK](https://www.npmjs.com/package/@api/gameshift)
- [Webhook Security Best Practices](https://docs.gameshift.dev/webhooks)

