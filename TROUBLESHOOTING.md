# Troubleshooting Guide

## Issue: Store Page Shows Nothing Despite Having SKUs

### Problem
You have SKUs in the database (visible in `/api/storefront/skus/list`), but the store page shows nothing.

### Cause
The SKUs reference inventory IDs that no longer exist in Gameshift (404 errors). The store page was filtering out SKUs with invalid inventory IDs.

### Solution (Already Fixed)
The store page now displays SKUs even when inventory details are missing:
- ✅ Uses SKU name if inventory name is missing
- ✅ Uses SKU price (dynamic from database)
- ✅ Shows placeholder image if inventory image is missing
- ✅ Shows "Inventory details unavailable" instead of stock info
- ✅ Both payment buttons work

### What You'll See
- Items displayed with SKU data
- Placeholder image
- "Inventory details unavailable" message
- Payment buttons functional

---

## Issue: Purchases Not Showing in Dashboard

### Problem
You made a USDC crypto purchase, but it doesn't appear in your dashboard.

### Possible Causes & Solutions

#### 1. Purchase Record Not Created
**Check**: Look for "Purchase record created" in server logs when making a purchase.

**Fix**: The purchase should be created automatically. If not:
- Check if `paymentId` is being returned from Gameshift
- Check server logs for errors

#### 2. Webhook Not Received
**Check**: Look for "Handling payment.completed webhook" in server logs.

**Fix**: 
- Ensure webhook URL is configured in Gameshift dashboard
- Check if webhook signature verification is passing
- In development, you can set `SKIP_WEBHOOK_VERIFICATION=true` in `.env.local`

#### 3. Purchase Status Still PENDING
**Check**: Go to `/dashboard` and check if purchase shows with "PENDING" status.

**Fix**: 
- Wait for webhook to update status
- Or manually check payment status in Gameshift dashboard
- Webhook should update status to "COMPLETED" automatically

#### 4. Wrong User ID
**Check**: Verify you're logged in as the same user who made the purchase.

**Fix**: 
- Logout and login again
- Check if `session.userId` matches the purchase `userId`

### Debugging Steps

1. **Check Purchase Creation**:
   ```bash
   # Look for this in server logs when making purchase:
   "Purchase record created: { purchaseId: '...', paymentId: '...', skuId: '...' }"
   ```

2. **Check Purchase Retrieval**:
   ```bash
   # Look for this in server logs when loading dashboard:
   "Found X purchases for user <userId>"
   ```

3. **Check Webhook**:
   ```bash
   # Look for this in server logs when payment completes:
   "Handling payment.completed webhook: { paymentId: '...', ... }"
   "Payment completed and purchase updated: { purchaseId: '...', paymentId: '...' }"
   ```

4. **Check Browser Console**:
   ```javascript
   // Open browser console on /dashboard
   // Look for:
   "Purchases loaded: [...]"
   ```

---

## Issue: 404 Errors for Inventory IDs

### Problem
Network tab shows 404 errors for inventory IDs like `6d975b27-24dd-4df9-92b8-33b0f3b43b9b`.

### Cause
SKUs in your database reference inventory IDs that were deleted or don't exist in your new Gameshift project.

### Solution
**Option 1: Clean Up Old SKUs (Recommended)**
```bash
npm run cleanup:db
```
This removes SKUs with invalid inventory IDs from your database.

**Option 2: Create New Inventories**
The store page will automatically create new inventories if no SKUs exist. You can also:
1. Delete old SKUs manually from MongoDB
2. Run `npm run setup` to create fresh inventories and SKUs

**Option 3: Ignore 404s (Current Behavior)**
The store page now handles 404s gracefully and still displays items. The 404s in the network tab are expected and won't break functionality.

---

## Issue: Inventory Not Decrementing After Purchase

### Problem
After completing a USDC purchase, the inventory quantity doesn't decrease.

### Cause
Inventory decrement is handled by Gameshift automatically for storefront purchases. If it's not working:

1. **Check Payment Status**: Ensure payment is actually completed
2. **Check Gameshift Dashboard**: Verify inventory quantity there
3. **Check Webhook**: Ensure webhook is being received and processed

### Solution
- Inventory decrement happens automatically on Gameshift's side
- Your local database doesn't track inventory - it's managed by Gameshift
- The store page fetches inventory details from Gameshift API
- If inventory doesn't decrement, check Gameshift dashboard directly

---

## Quick Fixes

### Clean Up Everything and Start Fresh
```bash
# 1. Clean up old SKUs and inventories
npm run cleanup:db

# 2. Clean up Gameshift resources (optional)
node scripts/cleanup.js

# 3. Create fresh inventories and SKUs
npm run setup

# 4. Restart the app
npm run dev
```

### Check Purchase Status Manually
```bash
# Check MongoDB purchases collection
# Or check Gameshift dashboard for payment status
```

### Enable Webhook Debugging
Add to `.env.local`:
```env
SKIP_WEBHOOK_VERIFICATION=true  # Only for development!
```

Then check server logs for webhook data.

---

## Common Questions

**Q: Why do I see 404 errors?**
A: Your SKUs reference old inventory IDs. The store page handles this gracefully and still shows items.

**Q: Why doesn't my purchase show up?**
A: Check:
1. Is purchase record created? (Check server logs)
2. Is webhook received? (Check server logs)
3. Are you logged in as the same user? (Check session)

**Q: Why doesn't inventory decrement?**
A: Inventory is managed by Gameshift. Check Gameshift dashboard directly. Your app only displays the current quantity.

**Q: Can I skip fetching inventory details?**
A: Yes, the store page now works without inventory details. It uses SKU data as fallback.

