# Hybrid Payment Strategy - USD Card + USDC Crypto

## Overview

This document outlines the hybrid payment approach that supports both:
- **USD Card Payments** - Using Gameshift's regular checkout API
- **USDC Crypto Payments** - Using Gameshift's storefront API

Both payment methods result in off-chain asset purchases tracked in our database.

## Architecture

```
┌─────────────────────────────────────────────────┐
│              Store Page (UI)                     │
│  Item: Power-Up Pack                             │
│  ┌─────────────────────────────────────────┐    │
│  │ 💳 Pay 0.1 USD (Card)                   │    │
│  │ ₿ Pay 0.1 USDC (Crypto)                 │    │
│  └─────────────────────────────────────────┘    │
└──────────────┬───────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
       ▼                ▼
┌─────────────┐  ┌──────────────────┐
│ USD Payment │  │ USDC Payment     │
│ (Card)      │  │ (Crypto)         │
└──────┬──────┘  └────────┬─────────┘
       │                  │
       ▼                  ▼
┌─────────────────────────────────────┐
│ POST /api/checkout/create           │
│ (Regular Checkout API)              │
│ - Uses Gameshift checkout API       │
│ - Creates Generic payment           │
│ - Returns checkout URL              │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ POST /api/storefront/purchase       │
│ (Storefront API)                    │
│ - Uses Gameshift storefront API     │
│ - Creates StorefrontPurchase        │
│ - Returns checkout URL              │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ Gameshift Checkout                  │
│ - User completes payment            │
│ - Card or Crypto wallet             │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│ Webhook: payment.completed           │
│ - Updates purchase status           │
│ - Records in MongoDB                │
│ - Both types handled                │
└─────────────────────────────────────┘
```

## Data Flow

### USD Card Payment Flow

1. **User clicks "Pay 0.1 USD (Card)"**
   - Frontend calls `POST /api/checkout/create`
   - Passes: `itemId`, `currencyId: 'USD'`, `paymentMethod: 'card'`

2. **Backend creates checkout session**
   - Uses `createCardPayment()` from `gameshift.service.ts`
   - Creates payment with Gameshift checkout API
   - Creates purchase record in MongoDB with:
     - `paymentType: 'Generic'`
     - `currencyId: 'USD'`
     - `status: 'PENDING'`

3. **User completes payment**
   - Redirected to Gameshift checkout
   - Enters card details
   - Payment processed

4. **Webhook received**
   - `payment.completed` event
   - Updates purchase status to `COMPLETED`
   - Purchase record exists in MongoDB

### USDC Crypto Payment Flow

1. **User clicks "Pay 0.1 USDC (Crypto)"**
   - Frontend calls `POST /api/storefront/purchase`
   - Passes: `skuId`, `quantity: 1`

2. **Backend creates storefront purchase**
   - Uses `purchaseSKU()` from `storefront.service.ts`
   - Creates payment with Gameshift storefront API
   - Creates purchase record in MongoDB with:
     - `paymentType: 'StorefrontPurchase'`
     - `currencyId: 'USDC'`
     - `status: 'PENDING'`

3. **User completes payment**
   - Redirected to Gameshift checkout
   - Connects crypto wallet
   - Approves transaction

4. **Webhook received**
   - `payment.completed` event
   - Updates purchase status to `COMPLETED`
   - Inventory decremented by Gameshift

## Database Schema

### Purchase Model

```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  gameshiftReferenceId: string,
  
  // For USD payments (Generic)
  itemId?: string,           // Item identifier
  itemName?: string,         // Item name
  
  // For USDC payments (StorefrontPurchase)
  skuId?: string,            // SKU identifier
  skuName?: string,          // SKU name
  
  paymentId: string,         // Gameshift payment ID
  paymentType: 'StorefrontPurchase' | 'Generic',
  currencyId: string,       // 'USD' or 'USDC'
  amount: string,
  status: 'PENDING' | 'COMPLETED' | 'FAILED',
  quantity: number,
  createdAt: Date,
  completedAt?: Date
}
```

## API Endpoints

### 1. USD Card Payment

**POST `/api/checkout/create`**
```json
{
  "itemId": "power-up-pack",
  "itemName": "Power-Up Pack",
  "currencyId": "USD",
  "paymentMethod": "card",
  "price": "0.1"
}
```

**Response:**
```json
{
  "paymentId": "...",
  "checkoutUrl": "https://checkout.gameshift.dev/...",
  "purchaseId": "..."
}
```

### 2. USDC Crypto Payment

**POST `/api/storefront/purchase`**
```json
{
  "skuId": "...",
  "quantity": 1
}
```

**Response:**
```json
{
  "purchaseId": "...",
  "paymentId": "...",
  "checkoutUrl": "https://checkout.gameshift.dev/...",
  "consentUrl": "..."
}
```

## Implementation Steps

1. **Update Purchase Model**
   - Support both `itemId`/`itemName` and `skuId`/`skuName`
   - Handle both payment types

2. **Create/Update Checkout API**
   - Handle USD card payments
   - Create purchase records
   - Link to inventory items

3. **Update Storefront Purchase API**
   - Already handles USDC crypto
   - Ensure purchase records are created

4. **Update Store Page**
   - Show both payment options
   - Route to correct API based on selection

5. **Update Purchase Flow Component**
   - Handle both payment types
   - Show appropriate checkout flow

6. **Update Webhook Handler**
   - Process both payment types
   - Update purchase status correctly

7. **Update Setup Script**
   - Create inventory and USDC SKU
   - Store item metadata for USD payments

## Key Differences

| Aspect | USD (Card) | USDC (Crypto) |
|--------|------------|---------------|
| API Endpoint | `/api/checkout/create` | `/api/storefront/purchase` |
| Gameshift API | `/nx/payments/checkout` | `/internal/storefront/skus/{skuId}/purchase` |
| Payment Type | `Generic` | `StorefrontPurchase` |
| SKU Required | No | Yes |
| Inventory Decrement | Manual (via webhook) | Automatic (by Gameshift) |
| Checkout Flow | Card form | Crypto wallet |

## Benefits

1. **Flexibility**: Users can choose their preferred payment method
2. **Unified Tracking**: All purchases tracked in same database
3. **Consistent UX**: Same checkout experience regardless of method
4. **Off-chain Assets**: Both methods result in off-chain asset purchases

## Notes

- USD payments don't use storefront SKUs (not supported by Gameshift)
- USD payments use regular checkout API
- Both payment types create purchase records in MongoDB
- Webhooks handle both payment types
- Inventory management differs:
  - USD: Manual tracking (we manage)
  - USDC: Automatic (Gameshift manages)

