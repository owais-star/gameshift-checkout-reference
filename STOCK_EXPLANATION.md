# Stock Explanation - Gameshift Storefront

## What is "Stock"?

In the Gameshift storefront system, **stock** refers to the quantity of **off-chain assets** available for purchase.

## Stock Fields

### `maxQuantity`
- **What it is**: The maximum number of items that can exist in the inventory
- **Set when**: Creating the inventory (via `/api/storefront/inventory`)
- **Example**: If you set `maxQuantity: 100`, you can have up to 100 of that item
- **Does it change?**: No, this is a fixed limit set at creation

### `currentQuantity`
- **What it is**: The current number of items **remaining** available for purchase
- **Starts at**: Same as `maxQuantity` when inventory is created
- **Decreases when**: Someone purchases an item via **storefront API** (USDC crypto payments)
- **Example**: If `maxQuantity: 100` and 5 items were sold, `currentQuantity: 95`

## How Stock Works

### For USDC Crypto Payments (Storefront API)

1. **Initial State**:
   - `maxQuantity: 100`
   - `currentQuantity: 100`

2. **User purchases 1 item**:
   - Payment completed via Gameshift storefront API
   - Gameshift **automatically decrements** the inventory
   - `currentQuantity: 99` (decreased by 1)

3. **After multiple purchases**:
   - Each purchase reduces `currentQuantity`
   - When `currentQuantity` reaches 0, item is out of stock

### For USD Card Payments (Regular Checkout API)

**Important**: USD card payments use the regular checkout API, **not** the storefront API.

- The inventory **may not automatically decrement** for USD payments
- You might need to handle inventory decrement manually via webhooks
- Or track it separately in your database

## Visual Example

```
Initial Inventory:
├─ maxQuantity: 100
└─ currentQuantity: 100  ← 100 items available

After 3 purchases (USDC):
├─ maxQuantity: 100      ← Still 100 (doesn't change)
└─ currentQuantity: 97   ← Now 97 available (decreased by 3)
```

## In Your Store Page

The stock information displayed shows:
- **Stock: X available** - This is `currentQuantity` from Gameshift
- **Max quantity: Y** - This is `maxQuantity` from Gameshift
- **Color coding**:
  - Green: `currentQuantity > 0` (in stock)
  - Red: `currentQuantity === 0` (out of stock)

## Key Points

1. **Stock = Available Items**: Stock represents how many off-chain assets are still available to purchase
2. **Automatic Decrement**: For USDC crypto payments, Gameshift automatically reduces stock when payment completes
3. **Manual Tracking**: For USD card payments, you may need to track stock separately
4. **Real-time**: The stock shown is fetched from Gameshift API, so it reflects the current state

## Use Cases

- **Limited Edition Items**: Set `maxQuantity: 50` to create only 50 items
- **Unlimited Items**: Set a high `maxQuantity: 10000` for items that can be purchased many times
- **Out of Stock**: When `currentQuantity: 0`, prevent purchases or show "Out of Stock" message

