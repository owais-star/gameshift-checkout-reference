# Direct USDC Payments Without Coinflow

## The Problem

Gameshift's `paymentController_checkout` API routes **all USDC payments through Coinflow**. There is currently **no Gameshift API endpoint** that allows direct USDC transfers without going through the Coinflow checkout flow.

## Current Gameshift Payment Options

1. **USDC via Checkout** → Routes through Coinflow (what you're experiencing)
2. **SOL via unique-assets** → Direct crypto payment with auto-minting
3. **USD via Checkout** → Card payments through Stripe

## Solutions

### Option 1: Accept Coinflow for USDC (Recommended)

**Pros:**
- Fully integrated with Gameshift
- Handles KYC/AML compliance
- User-friendly checkout experience
- Automatic payment confirmation

**Cons:**
- Users go through Coinflow interface
- Additional fees may apply

**This is Gameshift's intended flow for USDC payments.**

### Option 2: Use Direct Solana Transfers (Advanced)

If you **must** avoid Coinflow, you can implement direct Solana SPL token transfers:

#### Implementation Steps:

1. **Get Your Developer Wallet Address**
   - From Gameshift dashboard, or
   - Use your own Solana wallet address

2. **Create Payment Request with Wallet Address**
   ```typescript
   // Show user your wallet address and amount
   const paymentDetails = {
     walletAddress: 'YOUR_DEVELOPER_WALLET_ADDRESS',
     amount: '10', // USDC amount
     currency: 'USDC',
     memo: `Payment for ${itemId}` // Optional memo
   };
   ```

3. **User Transfers USDC Directly**
   - User sends USDC from their wallet to your wallet
   - Using Phantom, Backpack, or any Solana wallet

4. **Monitor Blockchain for Payment**
   ```typescript
   // Use Solana web3.js or Helius/QuickNode to monitor
   // for incoming USDC transfers to your wallet
   import { Connection, PublicKey } from '@solana/web3.js';
   
   async function monitorUSDCTransfer(
     walletAddress: string,
     expectedAmount: string,
     memo?: string
   ) {
     // Monitor Solana blockchain for USDC transfer
     // Check transaction signatures, amounts, and memos
   }
   ```

5. **Mint Asset After Confirmation**
   ```typescript
   // Once payment confirmed on-chain
   await mintAssetToUser(userId, itemDetails);
   ```

#### Required Libraries:
```bash
npm install @solana/web3.js @solana/spl-token
```

#### Challenges:
- ❌ No built-in payment confirmation
- ❌ Must handle blockchain monitoring yourself
- ❌ Must verify transactions manually
- ❌ No automatic refund handling
- ❌ Must handle edge cases (partial payments, wrong amounts, etc.)
- ❌ More complex implementation

### Option 3: Use SOL Instead of USDC

SOL payments via `payments/unique-assets` endpoint:
- ✅ Direct crypto payment
- ✅ Auto-mints assets
- ✅ No Coinflow
- ✅ Simpler implementation

**Trade-off:** Users pay in SOL instead of USDC.

## Recommendation

**For most use cases, accepting Coinflow for USDC is the best option** because:
1. It's the official Gameshift flow
2. Handles compliance automatically
3. Better user experience
4. Less development complexity

If you absolutely need direct USDC transfers, you'll need to:
1. Implement Solana blockchain monitoring
2. Handle payment verification yourself
3. Build your own payment confirmation system
4. Manage edge cases and errors

## Gameshift API Limitations

Gameshift's payment APIs are designed around their checkout system:
- `paymentController_checkout` → Always uses checkout (Coinflow for USDC)
- `payments/unique-assets` → Only for SOL, auto-mints
- `projectUserController_transfer` → For transferring items/assets, not payments

**There is no `directUSDCTransfer` or `acceptUSDCPayment` API in Gameshift.**

## Next Steps

1. **If you want to use Coinflow:** Continue with current implementation
2. **If you need direct transfers:** Implement Solana monitoring (see Option 2)
3. **If SOL is acceptable:** Switch to SOL payments using `createSOLPayment`

Would you like me to implement Option 2 (direct Solana transfers) or help optimize the Coinflow checkout experience?

