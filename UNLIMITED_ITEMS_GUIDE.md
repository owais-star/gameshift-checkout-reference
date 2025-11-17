# Unlimited Supply Items - Games Guide

## Overview

For games with **unlimited supply items** (no stock limit), you have several options in Gameshift's storefront system.

## Understanding Stock Limits

Gameshift's storefront API requires a `maxQuantity` when creating inventory. However, you can work around this for unlimited items.

## Option 1: Set Very High maxQuantity (Recommended)

**Best for**: Games with unlimited digital items (consumables, power-ups, etc.)

### How It Works

1. **Set a very high `maxQuantity`**:
   ```javascript
   {
     name: "Health Potion",
     maxQuantity: 999999  // Effectively unlimited
   }
   ```

2. **Stock will never run out**:
   - `currentQuantity` starts at 999999
   - Even after thousands of purchases, stock remains high
   - Users see "999999 items available" (or current count)

3. **Benefits**:
   - Works with existing Gameshift API
   - No special handling needed
   - Stock tracking still works
   - Can monitor total sales (999999 - currentQuantity = total sold)

### Example Setup

```javascript
// In your setup script or API
const unlimitedItem = {
  name: "Health Potion",
  description: "Restores 50 HP",
  imageUrl: "...",
  maxQuantity: 999999  // Effectively unlimited
};
```

## Option 2: Ignore Stock Display (UI Only)

**Best for**: When you don't want to show stock at all

### How It Works

1. **Set high `maxQuantity`** (same as Option 1)
2. **Hide stock display in UI**:
   ```tsx
   // Don't show stock info for unlimited items
   {maxQuantity && maxQuantity < 10000 && (
     <div>Stock: {currentQuantity}</div>
   )}
   ```

3. **Benefits**:
   - Clean UI for unlimited items
   - Still tracks internally
   - No confusion for users

## Option 3: Separate Unlimited Items Flag

**Best for**: Mixed inventory (some limited, some unlimited)

### Implementation

```typescript
interface Inventory {
  id: string;
  name: string;
  maxQuantity: number;
  isUnlimited?: boolean;  // Custom flag
}

// In your store page
const isUnlimited = inventory.maxQuantity >= 999999;

// Display logic
{!isUnlimited && (
  <div>Available: {currentQuantity} items</div>
)}
{isUnlimited && (
  <div className="text-green-600">✓ Always Available</div>
)}
```

## Recommended Approach for Games

### For Unlimited Digital Items

```javascript
// Setup script
const GAME_ITEMS = [
  {
    name: "Health Potion",
    description: "Restores 50 HP",
    maxQuantity: 999999,  // Unlimited
    price: { USD: "0.50", USDC: "0.50" }
  },
  {
    name: "Mana Potion",
    description: "Restores 30 MP",
    maxQuantity: 999999,  // Unlimited
    price: { USD: "0.50", USDC: "0.50" }
  },
  {
    name: "Legendary Sword",
    description: "Limited edition weapon",
    maxQuantity: 100,  // Limited supply
    price: { USD: "10.00", USDC: "10.00" }
  }
];
```

### UI Display Logic

```tsx
// In store page component
const isUnlimited = inventory.maxQuantity >= 999999;

return (
  <div>
    {/* Item details */}
    
    {/* Stock info - only show for limited items */}
    {!isUnlimited && (
      <div>
        <span>Available: {currentQuantity} items</span>
        <span>Total: {maxQuantity} items</span>
      </div>
    )}
    
    {isUnlimited && (
      <div className="text-green-600 text-sm">
        ✓ Unlimited supply - Always available
      </div>
    )}
  </div>
);
```

## What Happens When Purchasing

### Unlimited Items (maxQuantity: 999999)

1. **User purchases item**
2. **Gameshift decrements stock**: 999999 → 999998
3. **Stock still shows as available**: "999998 items available"
4. **No impact on user experience**: Item remains purchasable

### Limited Items (maxQuantity: 100)

1. **User purchases item**
2. **Gameshift decrements stock**: 100 → 99
3. **Stock decreases**: "99 items available"
4. **When stock reaches 0**: Item becomes unavailable

## Best Practices

### 1. Use Consistent High Values

```javascript
const UNLIMITED_QUANTITY = 999999;  // Define constant

const items = [
  { name: "Potion", maxQuantity: UNLIMITED_QUANTITY },
  { name: "Sword", maxQuantity: 100 }  // Limited
];
```

### 2. Document in Code

```javascript
// Unlimited supply items use 999999 as maxQuantity
// This allows tracking while appearing unlimited to users
const UNLIMITED_SUPPLY = 999999;
```

### 3. UI Indicators

```tsx
// Show different UI for unlimited vs limited
{maxQuantity >= 999999 ? (
  <Badge color="green">Unlimited</Badge>
) : (
  <Badge color="blue">{currentQuantity} left</Badge>
)}
```

## Example: Game Store Setup

```javascript
// scripts/setup.js
const GAME_ITEMS = [
  // Unlimited consumables
  {
    name: "Health Potion",
    description: "Restores 50 HP",
    maxQuantity: 999999,
    skus: [
      { price: { currencyId: 'USDC', naturalAmount: '0.5' } }
    ]
  },
  
  // Limited cosmetics
  {
    name: "Rare Skin",
    description: "Exclusive character skin",
    maxQuantity: 1000,  // Limited to 1000
    skus: [
      { price: { currencyId: 'USDC', naturalAmount: '5.0' } }
    ]
  },
  
  // Seasonal items
  {
    name: "Holiday Pack",
    description: "Limited time offer",
    maxQuantity: 500,  // Very limited
    skus: [
      { price: { currencyId: 'USDC', naturalAmount: '2.0' } }
    ]
  }
];
```

## Summary

**For unlimited items:**
- ✅ Set `maxQuantity: 999999` (or similar high value)
- ✅ Stock tracking still works
- ✅ Items never run out
- ✅ Can track total sales
- ✅ Optionally hide stock display in UI

**For limited items:**
- ✅ Set realistic `maxQuantity` (e.g., 100, 1000)
- ✅ Show stock count
- ✅ Handle out-of-stock state
- ✅ Create scarcity for special items

## Code Example

```typescript
// Helper function to check if item is unlimited
function isUnlimitedItem(maxQuantity: number): boolean {
  return maxQuantity >= 999999;
}

// In your store page
{isUnlimitedItem(inventory.maxQuantity) ? (
  <div className="text-green-600">✓ Always Available</div>
) : (
  <div>Available: {inventory.currentQuantity} / {inventory.maxQuantity}</div>
)}
```

