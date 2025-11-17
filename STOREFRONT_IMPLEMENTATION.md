# Storefront Off-Chain Asset Purchase Implementation

This document describes the storefront implementation for purchasing off-chain assets using crypto checkout (USDC, SOL, or custom SPL tokens).

## Overview

The storefront system allows you to:
1. Create off-chain asset inventories (non-NFT items)
2. Create SKUs (Stock Keeping Units) with crypto prices
3. Purchase SKUs using crypto payments
4. Track inventory quantities

## Architecture

### Services

**`lib/services/storefront.service.ts`**
- `createOffChainInventory()` - Creates inventory for off-chain assets
- `createSKU()` - Creates a SKU with pricing
- `purchaseSKU()` - Initiates purchase (creates payment)
- `getInventoryStatus()` - Gets current inventory status

### API Routes

**`/api/storefront/inventory`** (POST)
- Creates off-chain asset inventory
- Requires: `name`, `imageUrl`, `maxQuantity`
- Optional: `description`

**`/api/storefront/skus`** (POST)
- Creates a SKU
- Requires: `name`, `price` (with `currencyId` and `naturalAmount`), `inventory` (with `type: "OffChainAsset"` and `id`)

**`/api/storefront/purchase`** (POST)
- Purchases a SKU (creates payment)
- Requires: `skuId`, `quantity`
- Optional: `initiatorEmail`
- Returns: `checkoutUrl` for crypto payment

### Components

**`components/StorefrontPurchaseFlow.tsx`**
- Handles the purchase flow for storefront items
- Initiates purchase
- Shows checkout in WebView
- Handles payment completion

**`app/storefront/page.tsx`**
- Storefront page showing available SKUs
- Creates sample inventory and SKU on load
- Allows browsing and purchasing items

## Usage Flow

### 1. Create Inventory

```typescript
POST /api/storefront/inventory
{
  "name": "Power-Up Pack",
  "description": "A powerful item",
  "imageUrl": "https://via.placeholder.com/300",
  "maxQuantity": 100
}
```

### 2. Create SKU

```typescript
POST /api/storefront/skus
{
  "name": "Power-Up Pack",
  "price": {
    "currencyId": "USDC",
    "naturalAmount": "2.5"
  },
  "inventory": {
    "type": "OffChainAsset",
    "id": "<inventory_id>"
  }
}
```

### 3. Purchase SKU

```typescript
POST /api/storefront/purchase
{
  "skuId": "<sku_id>",
  "quantity": 1
}
```

Returns:
```json
{
  "purchaseId": "...",
  "paymentId": "...",
  "checkoutUrl": "https://checkout.gameshift.dev/...",
  "consentUrl": "https://checkout.gameshift.dev/..."
}
```

### 4. Complete Payment

Navigate to `checkoutUrl` and complete the crypto payment using your wallet.

## Environment Variables

Add to `.env.local`:

```env
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_storefront_client_api_key
```

This key is required for:
- Creating inventory (`/api/storefront/inventory`)
- Purchasing SKUs (`/api/storefront/purchase`)

## Supported Currencies

- **SOL** - Pre-registered, works immediately
- **USDC** - Pre-registered, works immediately
- **Custom SPL Tokens** - Must be registered first via Gameshift dashboard or API

## Key Differences from Regular Payments

### Regular Payment Flow
- Uses `POST /nx/payments` (checkout API)
- Creates NFT assets
- Payment type: `Generic` or `AssetMint`

### Storefront Payment Flow
- Uses `POST /internal/storefront/skus/{skuId}/purchase`
- Creates off-chain assets (inventory decrement)
- Payment type: `StorefrontPurchase`
- Requires `x-storefront-client-api-key` header

## Payment Completion

After purchase:
1. User is redirected to checkout URL
2. User connects wallet and approves transaction
3. Payment is processed on-chain
4. Inventory quantity is decremented
5. Webhook is sent (if configured)

## Webhook Events

Storefront purchases trigger webhooks with:
- `type: "payment.completed"`
- `paymentType: "StorefrontPurchase"`
- Transaction metadata includes token transfer details

## Testing

1. Navigate to `/storefront`
2. Page automatically creates sample inventory and SKU
3. Click "Buy Now" on an item
4. Click "Purchase with USDC"
5. Complete payment in checkout
6. Verify inventory decrement

## API Endpoints Reference

### Gameshift Storefront API

All endpoints use base URL: `https://api.gameshift.dev` (or configured base URL)

**Create Inventory**
```
POST /nx/storefront/inventory/OffChainAsset
Headers:
  x-api-key: <api_key>
  x-storefront-client-api-key: <storefront_client_api_key>
Body: { name, imageUrl, maxQuantity, description? }
```

**Create SKU**
```
POST /nx/storefront/skus
Headers:
  x-api-key: <api_key>
Body: { name, price: { currencyId, naturalAmount }, inventory: { type, id } }
```

**Purchase SKU**
```
POST /internal/storefront/skus/{skuId}/purchase
Headers:
  x-api-key: <api_key>
  x-storefront-client-api-key: <storefront_client_api_key>
Body: { quantity, userReferenceId, initiatorEmail? }
```

**Get Inventory**
```
GET /nx/storefront/inventory/OffChainAsset/{inventoryId}
Headers:
  x-api-key: <api_key>
```

**Get Payment Status**
```
GET /nx/payments/{paymentId}
Headers:
  x-api-key: <api_key>
```

## Notes

- Off-chain assets don't create NFTs - they only decrement inventory
- Inventory quantities are managed by Gameshift
- SKUs can be priced in any registered currency
- Storefront client API key is different from main API key
- Payment completion is tracked via webhooks or polling

## Troubleshooting

**"GAMESHIFT_STOREFRONT_CLIENT_API_KEY is not configured"**
- Add the storefront client API key to `.env.local`
- Get it from your Gameshift dashboard

**"User not registered with Gameshift"**
- Create a user first via `POST /api/users/create`
- Update `lib/data/mockUsers.ts` with the real reference ID

**Payment not completing**
- Check wallet connection
- Verify sufficient balance
- Check Gameshift dashboard for payment status

