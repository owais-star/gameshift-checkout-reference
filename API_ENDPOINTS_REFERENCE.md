# Gameshift API Endpoints Reference

Most API calls in this project use the `/nx` prefix for Gameshift APIs. **Exception**: Purchase endpoints require `/internal` for security (by design).

## Storefront API Endpoints

### 1. Create Off-Chain Inventory
- **Endpoint**: `POST /nx/storefront/inventory/OffChainAsset`
- **Service**: `lib/services/storefront.service.ts` → `createOffChainInventory()`
- **Headers**: 
  - `x-api-key`
  - `x-storefront-client-api-key`
- **Used in**: `app/api/storefront/inventory/route.ts`

### 2. Create SKU
- **Endpoint**: `POST /nx/storefront/skus`
- **Service**: `lib/services/storefront.service.ts` → `createSKU()`
- **Headers**: 
  - `x-api-key`
- **Used in**: `app/api/storefront/skus/route.ts`, `scripts/setup.js`

### 3. Purchase SKU
- **Endpoint**: `POST /internal/storefront/skus/{skuId}/purchase`
- **Service**: `lib/services/storefront.service.ts` → `purchaseSKU()`
- **Headers**: 
  - `x-api-key`
  - `x-storefront-client-api-key`
- **Note**: Purchase requires `/internal` endpoint (not `/nx`). This is by design for security.
- **Used in**: `app/api/storefront/purchase/route.ts`

### 4. Get Inventory Status
- **Endpoint**: `GET /nx/storefront/inventory/OffChainAsset/{inventoryId}`
- **Service**: `lib/services/storefront.service.ts` → `getInventoryStatus()`
- **Headers**: 
  - `x-api-key`
- **Used in**: `app/api/storefront/inventory/[id]/route.ts`

## Payment API Endpoints

### 5. Create Payment (Checkout)
- **Endpoint**: Uses SDK method `paymentController_checkout()`
- **Service**: `lib/services/gameshift.service.ts` → `createCardPayment()`, `createUSDCryptoPayment()`
- **SDK**: The SDK handles the `/nx` prefix internally
- **Used in**: `app/api/checkout/create/route.ts`

### 6. Create SOL Payment (Unique Assets)
- **Endpoint**: `POST /nx/payments/unique-assets`
- **Service**: `lib/services/gameshift.service.ts` → `createSOLPayment()`
- **Headers**: 
  - `x-api-key`
- **Used in**: `lib/services/gameshift.service.ts` → `createPayment()`

## User Management API Endpoints

### 7. Create User
- **Endpoint**: Uses SDK method `projectUserController_create()`
- **Service**: `lib/services/gameshift.service.ts` → `createUser()`
- **SDK**: The SDK handles the `/nx` prefix internally
- **Used in**: `app/api/users/create/route.ts`

## Asset Management API Endpoints

### 8. Create Asset (Mint)
- **Endpoint**: Uses SDK method `assetController_createAsset()`
- **Service**: `lib/services/gameshift.service.ts` → `mintAssetToUser()`
- **SDK**: The SDK handles the `/nx` prefix internally
- **Used in**: Webhook handlers (for minting assets after payment)

## Summary

✅ **All direct API calls use `/nx` prefix (except purchases):**
- `/nx/storefront/inventory/OffChainAsset`
- `/nx/storefront/skus`
- `/nx/storefront/inventory/OffChainAsset/{inventoryId}`
- `/nx/payments/unique-assets`

⚠️ **Purchase endpoint uses `/internal` (by design):**
- `/internal/storefront/skus/{skuId}/purchase` - Required for security, not available in `/nx`

✅ **SDK methods (automatically use `/nx`):**
- `paymentController_checkout()` → `/nx/payments/checkout`
- `projectUserController_create()` → `/nx/project-users`
- `assetController_createAsset()` → `/nx/assets`

## Base URL

All API calls use:
- **Base URL**: `https://api.gameshift.dev` (or `GAMESHIFT_BASE_URL` from config)
- **Config**: `config/gameshift.config.ts`

## Verification

To verify all endpoints use `/nx`:
```bash
# Search for any non-/nx API calls
grep -r "api.gameshift\|gameshift.dev" --include="*.ts" --include="*.js" | grep -v "/nx"
```

