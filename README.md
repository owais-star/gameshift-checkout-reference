# Gameshift Storefront Demo - Complete Reference Implementation

A comprehensive Next.js reference implementation demonstrating Gameshift's storefront features for off-chain asset purchases with both credit card (USD) and crypto (USDC) payments.

## 🎯 Overview

This is a **complete demo/reference implementation** for projects wanting to integrate Gameshift's storefront capabilities. It demonstrates:

- ✅ User authentication with Gameshift
- ✅ User session management with MongoDB
- ✅ Storefront for off-chain assets
- ✅ Dual payment methods (Credit Card USD + Crypto USDC)
- ✅ Purchase history and inventory tracking
- ✅ Webhook handling for payment events
- ✅ Complete setup automation

## 🏗️ Architecture

```
┌─────────────────┐
│   User Login    │ → Gameshift User Creation
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Dashboard     │ → View Purchased Items
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│     Store       │ → Browse Available Items
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Purchase      │ → Choose USD (Card) or USDC (Crypto)
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Checkout      │ → Gameshift Checkout Flow
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Webhook       │ → Update Purchase Status
└─────────────────┘
```

## 📋 Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)
- Gameshift API key
- Gameshift Storefront Client API key
- Gameshift webhook secret

## 🚀 Quick Start

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Environment Variables

Create `.env.local`:

```env
# Gameshift Configuration
GAMESHIFT_API_KEY=your_gameshift_api_key
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_storefront_client_api_key
GAMESHIFT_BASE_URL=https://api.gameshift.dev
GAMESHIFT_WEBHOOK_SECRET=your_webhook_secret

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=gameshift-demo

# JWT Secret (generate a random string)
JWT_SECRET=your-random-secret-key-here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Setup Script

Initialize Gameshift resources (inventories and SKUs):

```bash
npm run setup
```

This creates:
- Sample inventories in Gameshift
- SKUs with USD and USDC pricing
- Ready-to-use store items

### 4. Start Development Server

```bash
npm run dev
```

### 5. Access the Application

- **Login Page**: http://localhost:3000/login
- **Dashboard**: http://localhost:3000/dashboard (after login)
- **Store**: http://localhost:3000/store (after login)

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/              # Authentication endpoints
│   │   │   ├── login/         # User login
│   │   │   ├── logout/        # User logout
│   │   │   └── me/            # Get current user
│   │   ├── purchases/         # Get user purchases
│   │   ├── storefront/        # Storefront API
│   │   │   ├── inventory/     # Create inventory
│   │   │   ├── skus/          # Create/list SKUs
│   │   │   └── purchase/       # Purchase SKU
│   │   └── webhooks/           # Payment webhooks
│   ├── dashboard/             # User dashboard page
│   ├── login/                 # Login page
│   └── store/                 # Store page
├── components/
│   ├── LoginForm.tsx          # Login component
│   ├── UserDashboard.tsx     # Dashboard component
│   ├── StorefrontPurchaseFlow.tsx  # Purchase flow
│   └── CheckoutWebView.tsx    # Checkout iframe
├── lib/
│   ├── db/
│   │   └── mongodb.ts         # MongoDB connection
│   ├── models/                # Database models
│   │   ├── User.ts            # User model
│   │   ├── Purchase.ts        # Purchase model
│   │   └── SKU.ts             # SKU model
│   ├── services/
│   │   ├── gameshift.service.ts    # Gameshift API service
│   │   └── storefront.service.ts   # Storefront API service
│   └── auth/
│       └── session.ts         # Session management
├── scripts/
│   └── setup.js               # Setup script
└── middleware.ts              # Route protection
```

## 🔐 Authentication Flow

1. **User Login**:
   - User provides email and Gameshift reference ID
   - System creates/updates user in MongoDB
   - Creates JWT session token
   - Stores session in HTTP-only cookie

2. **Session Management**:
   - JWT token stored in cookie (7-day expiration)
   - Protected routes check session
   - API routes verify session for authenticated requests

3. **User Data**:
   - Stored in MongoDB
   - Linked to Gameshift reference ID
   - Tracks purchases and wallet address

## 🛒 Storefront Flow

### Creating Inventory and SKUs

**Option 1: Use Setup Script** (Recommended)
```bash
npm run setup
```

**Option 2: Manual API Calls**
```typescript
// Create inventory
POST /api/storefront/inventory
{
  "name": "Power-Up Pack",
  "description": "A powerful item",
  "imageUrl": "https://...",
  "maxQuantity": 100
}

// Create SKU with USD price
POST /api/storefront/skus
{
  "name": "Power-Up Pack (USD)",
  "price": { "currencyId": "USD", "naturalAmount": "5.00" },
  "inventory": { "type": "OffChainAsset", "id": "<inventory_id>" }
}

// Create SKU with USDC price
POST /api/storefront/skus
{
  "name": "Power-Up Pack (USDC)",
  "price": { "currencyId": "USDC", "naturalAmount": "5.00" },
  "inventory": { "type": "OffChainAsset", "id": "<inventory_id>" }
}
```

### Purchase Flow

1. **User browses store** → Sees available items with USD and USDC options
2. **User selects item** → Chooses payment method (USD or USDC)
3. **Purchase initiated** → Creates payment in Gameshift
4. **Checkout** → User redirected to Gameshift checkout
5. **Payment completion** → Webhook updates purchase status
6. **Dashboard update** → User sees new purchase

## 💳 Payment Methods

### Credit Card (USD)
- Uses Gameshift's checkout with Stripe integration
- User enters card details in checkout
- Payment processed via Coinflow

### Crypto (USDC)
- Uses Gameshift's checkout with crypto wallet
- User connects wallet (Phantom, Backpack, etc.)
- Payment processed on Solana blockchain

## 🔔 Webhook Setup

### For Local Development

1. **Use ngrok or similar**:
   ```bash
   ngrok http 3000
   ```

2. **Configure webhook in Gameshift dashboard**:
   - URL: `https://your-ngrok-url.ngrok.io/api/webhooks/payments`
   - Events: `payment.initiated`, `payment.completed`, `payment.failed`

3. **Add webhook secret to `.env.local`**:
   ```env
   GAMESHIFT_WEBHOOK_SECRET=your_webhook_secret
   ```

### For Production (Vercel)

1. Deploy to Vercel
2. Configure webhook URL: `https://your-domain.com/api/webhooks/payments`
3. Add environment variables in Vercel dashboard

## 🗄️ Database Schema

### Users Collection
```typescript
{
  _id: ObjectId,
  email: string,
  gameshiftReferenceId: string,
  gameshiftWalletAddress?: string,
  createdAt: Date,
  updatedAt: Date
}
```

### Purchases Collection
```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  gameshiftReferenceId: string,
  skuId: string,
  skuName: string,
  paymentId: string,
  paymentType: 'StorefrontPurchase',
  currencyId: string,
  amount: string,
  status: 'PENDING' | 'COMPLETED' | 'FAILED',
  quantity: number,
  createdAt: Date,
  completedAt?: Date
}
```

### SKUs Collection (Cache)
```typescript
{
  _id: ObjectId,
  gameshiftSkuId: string,
  name: string,
  price: { currencyId: string, naturalAmount: string },
  inventoryId: string,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚢 Deployment to Vercel

### 1. Prepare for Deployment

1. **Set up MongoDB Atlas**:
   - Create free cluster at https://www.mongodb.com/cloud/atlas
   - Get connection string
   - Whitelist Vercel IPs (or use 0.0.0.0/0 for demo)

2. **Prepare environment variables**:
   - All variables from `.env.local` need to be in Vercel

### 2. Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Or connect GitHub repo to Vercel dashboard
```

### 3. Configure Vercel Environment Variables

In Vercel dashboard → Settings → Environment Variables:

- `GAMESHIFT_API_KEY`
- `GAMESHIFT_STOREFRONT_CLIENT_API_KEY`
- `GAMESHIFT_BASE_URL`
- `GAMESHIFT_WEBHOOK_SECRET`
- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `JWT_SECRET`
- `NEXT_PUBLIC_APP_URL` (your Vercel URL)

### 4. Update Webhook URL

In Gameshift dashboard, update webhook URL to:
```
https://your-vercel-app.vercel.app/api/webhooks/payments
```

## 📚 Key Features Explained

### 1. User Authentication
- Simple email + Gameshift reference ID login
- JWT-based sessions
- MongoDB user storage
- Session cookies (HTTP-only, secure)

### 2. Storefront System
- Off-chain asset inventories
- SKU management with pricing
- Support for multiple currencies (USD, USDC, SOL, etc.)
- Inventory quantity tracking

### 3. Purchase Flow
- Dual payment options per item
- Gameshift checkout integration
- Purchase tracking in database
- Real-time status updates via webhooks

### 4. Dashboard
- View all purchases
- Purchase history
- Account information
- Quick access to store

## 🔧 Setup Script

The setup script (`scripts/setup.js`) automates:

1. Creating sample inventories
2. Creating SKUs with USD and USDC pricing
3. Outputting configuration summary

**Run setup:**
```bash
npm run setup
```

**Customize setup:**
Edit `scripts/setup.js` to add your own items.

## 🧪 Testing the Flow

1. **Create a user**:
   - Go to `/login`
   - Enter email and Gameshift reference ID
   - Click "Login"

2. **Browse store**:
   - Go to `/store`
   - See available items
   - Each item has USD and USDC options

3. **Make a purchase**:
   - Click "Buy Now" on an item
   - Choose payment method
   - Complete checkout
   - Return to dashboard

4. **View purchases**:
   - Go to `/dashboard`
   - See purchase history
   - Check payment status

## 📖 API Reference

### Authentication

**POST `/api/auth/login`**
```json
{
  "email": "user@example.com",
  "referenceId": "user-reference-id"
}
```

**GET `/api/auth/me`**
Returns current user information

**POST `/api/auth/logout`**
Logs out user

### Storefront

**POST `/api/storefront/inventory`**
Create inventory

**POST `/api/storefront/skus`**
Create SKU

**GET `/api/storefront/skus/list`**
List all SKUs

**POST `/api/storefront/purchase`**
Purchase a SKU

### Purchases

**GET `/api/purchases`**
Get user's purchases

## 🐛 Troubleshooting

### "MongoDB connection failed"
- Check `MONGODB_URI` in `.env.local`
- Verify MongoDB Atlas cluster is running
- Check IP whitelist in MongoDB Atlas

### "User not registered with Gameshift"
- Create user first via `/api/users/create`
- Or use existing Gameshift reference ID

### "GAMESHIFT_STOREFRONT_CLIENT_API_KEY is not configured"
- Add storefront client API key to `.env.local`
- Get it from Gameshift dashboard

### Webhook not receiving events
- Verify webhook URL is publicly accessible
- Check webhook secret matches
- Verify webhook is configured in Gameshift dashboard

## 📝 Notes

- This is a **reference implementation** for learning and integration
- In production, add proper error handling, validation, and security measures
- MongoDB connection is optimized for serverless (Vercel)
- Sessions use JWT tokens (consider refresh tokens for production)
- Webhook verification is implemented for security

## 🔗 Resources

- [Gameshift Documentation](https://docs.gameshift.dev)
- [Gameshift Storefront API](https://docs.gameshift.dev/docs/storefront-api)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Vercel Deployment](https://vercel.com/docs)

## 📄 License

MIT
