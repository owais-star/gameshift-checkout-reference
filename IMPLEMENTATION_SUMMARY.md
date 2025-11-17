# Hybrid Payment Strategy - Implementation Summary

## ✅ Implementation Complete

The hybrid payment strategy has been successfully implemented! Here's what was built:

## 🏗️ Architecture Overview

### Payment Flow

```
Store Page
  ↓
User clicks "Pay USD (Card)" or "Pay USDC (Crypto)"
  ↓
┌─────────────────────┬─────────────────────┐
│  USD (Card)         │  USDC (Crypto)       │
│  /api/checkout/create│  /api/storefront/purchase│
│  Regular Checkout   │  Storefront API      │
└──────────┬──────────┴──────────┬───────────┘
           │                    │
           ▼                    ▼
    Gameshift Checkout    Gameshift Checkout
    (Card Payment)        (Crypto Wallet)
           │                    │
           └──────────┬─────────┘
                      ▼
            Webhook: payment.completed
                      ▼
            Update Purchase Status
            (MongoDB)
```

## 📁 Files Created/Modified

### New Files
1. **`HYBRID_PAYMENT_STRATEGY.md`** - Complete strategy documentation
2. **`lib/models/StoreItem.ts`** - Model for USD payment items
3. **`components/HybridPurchaseFlow.tsx`** - Component handling both payment types
4. **`app/api/store/items/route.ts`** - API for managing store items

### Modified Files
1. **`lib/models/Purchase.ts`** - Added support for both `itemId`/`itemName` and `skuId`/`skuName`
2. **`app/api/checkout/create/route.ts`** - Updated to use session auth and create purchase records
3. **`app/api/storefront/purchase/route.ts`** - Updated to get SKU details for purchase records
4. **`app/store/page.tsx`** - Updated to show both payment options and use hybrid flow
5. **`components/UserDashboard.tsx`** - Updated to display both payment types
6. **`app/api/purchases/route.ts`** - Updated to return both item and SKU data
7. **`scripts/setup.js`** - Updated to skip USD SKUs and explain hybrid approach

## 🔑 Key Features

### 1. Dual Payment Options
- **USD Card Payments**: Uses Gameshift's regular checkout API
- **USDC Crypto Payments**: Uses Gameshift's storefront API
- Both options shown on each item card

### 2. Unified Purchase Tracking
- All purchases stored in MongoDB `purchases` collection
- Supports both `Generic` (USD) and `StorefrontPurchase` (USDC) payment types
- Purchase records include:
  - `itemId`/`itemName` for USD payments
  - `skuId`/`skuName` for USDC payments
  - Payment type, currency, amount, status

### 3. Store Items Management
- Store items created for USD payments (not using storefront SKUs)
- Stored in MongoDB `storeItems` collection
- Linked to Gameshift inventory IDs

### 4. Webhook Handling
- Handles both payment types
- Updates purchase status on completion
- Works with both `Generic` and `StorefrontPurchase` payment types

## 📊 Database Schema

### Purchases Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  gameshiftReferenceId: string,
  
  // USD payments (Generic)
  itemId?: string,
  itemName?: string,
  
  // USDC payments (StorefrontPurchase)
  skuId?: string,
  skuName?: string,
  
  paymentId: string,
  paymentType: 'StorefrontPurchase' | 'Generic',
  currencyId: 'USD' | 'USDC',
  amount: string,
  status: 'PENDING' | 'COMPLETED' | 'FAILED',
  quantity: number,
  createdAt: Date,
  completedAt?: Date
}
```

### StoreItems Collection
```typescript
{
  _id: ObjectId,
  itemId: string,  // Maps to inventory ID
  name: string,
  description?: string,
  imageUrl?: string,
  price: {
    USD: string,
    USDC: string
  },
  inventoryId?: string,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 How It Works

### USD Card Payment Flow

1. User clicks "💳 Pay 0.1 USD (Card)"
2. Frontend calls `POST /api/checkout/create` with:
   ```json
   {
     "itemId": "inventory-id",
     "itemName": "Power-Up Pack",
     "price": "0.1"
   }
   ```
3. Backend:
   - Authenticates user
   - Gets store item details
   - Creates payment via Gameshift checkout API
   - Creates purchase record with `paymentType: 'Generic'`
4. User completes card payment in Gameshift checkout
5. Webhook updates purchase status to `COMPLETED`

### USDC Crypto Payment Flow

1. User clicks "₿ Pay 0.1 USDC (Crypto)"
2. Frontend calls `POST /api/storefront/purchase` with:
   ```json
   {
     "skuId": "sku-id",
     "quantity": 1
   }
   ```
3. Backend:
   - Authenticates user
   - Gets SKU details
   - Creates payment via Gameshift storefront API
   - Creates purchase record with `paymentType: 'StorefrontPurchase'`
4. User completes crypto payment in Gameshift checkout
5. Webhook updates purchase status to `COMPLETED`
6. Gameshift automatically decrements inventory

## 🎯 User Experience

### Store Page
- Shows items with both payment buttons
- Same price for both options (0.1)
- Clear visual distinction (blue for card, purple for crypto)

### Purchase Flow
- `HybridPurchaseFlow` component shows both options
- User selects payment method
- Appropriate API called based on selection
- Same checkout experience for both

### Dashboard
- Shows all purchases (both types)
- Displays payment type (Card Payment / Crypto Payment)
- Shows item/SKU information appropriately

## 🔧 Setup

1. **Run setup script**:
   ```bash
   npm run setup
   ```
   - Creates inventories
   - Creates USDC SKUs (skips USD - not supported)
   - Explains hybrid approach

2. **Create store items** (done automatically in store page):
   - Store items created via `/api/store/items`
   - Links to inventory IDs
   - Stores USD and USDC prices

3. **Start app**:
   ```bash
   npm run dev
   ```

## 📝 API Endpoints

### USD Card Payment
```
POST /api/checkout/create
Body: { itemId, itemName, price }
Response: { paymentId, checkoutUrl, purchaseId }
```

### USDC Crypto Payment
```
POST /api/storefront/purchase
Body: { skuId, quantity }
Response: { purchaseId, paymentId, checkoutUrl }
```

### Store Items
```
POST /api/store/items
Body: { itemId, name, description, imageUrl, price, inventoryId }

GET /api/store/items
Response: { items: [...] }
```

## ✅ Benefits

1. **Flexibility**: Users choose payment method
2. **Unified Tracking**: All purchases in one place
3. **Consistent UX**: Same checkout experience
4. **Off-chain Assets**: Both methods result in off-chain purchases
5. **Scalable**: Easy to add more payment methods

## 🎓 For Reference Projects

This implementation demonstrates:
- How to handle multiple payment methods
- How to work around API limitations (USD not in storefront)
- How to unify different payment flows
- How to track purchases consistently
- How to build a complete storefront with Gameshift

## 📚 Documentation

- **`HYBRID_PAYMENT_STRATEGY.md`** - Detailed strategy document
- **`README.md`** - Main project documentation
- **`ARCHITECTURE.md`** - System architecture
- **`DEPLOYMENT.md`** - Deployment guide

