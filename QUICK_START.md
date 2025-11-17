# Quick Start Guide

Get up and running in 5 minutes!

## 🚀 Fast Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up MongoDB Atlas (Free)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create M0 (Free) cluster
4. Create database user
5. Whitelist IP: `0.0.0.0/0` (for demo)
6. Get connection string

### 3. Configure Environment

Create `.env.local`:

```env
# Gameshift
GAMESHIFT_API_KEY=your_api_key
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_storefront_client_api_key
GAMESHIFT_BASE_URL=https://api.gameshift.dev
GAMESHIFT_WEBHOOK_SECRET=your_webhook_secret

# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gameshift-demo
MONGODB_DB_NAME=gameshift-demo

# JWT (generate: openssl rand -base64 32)
JWT_SECRET=your-random-secret

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Initialize Gameshift Resources

```bash
npm run setup
```

This creates:
- Sample inventories
- SKUs with USD and USDC pricing

### 5. Start App

```bash
npm run dev
```

### 6. Create User & Login

1. Go to http://localhost:3000/login
2. Create user first: `POST /api/users/create` or use existing Gameshift reference ID
3. Login with email and reference ID

### 7. Test Purchase Flow

1. Go to `/store`
2. Click "Buy Now" on an item
3. Choose USD (card) or USDC (crypto)
4. Complete checkout
5. Check `/dashboard` for purchase

## 📁 What Was Built

### Complete Flow
✅ User authentication with Gameshift  
✅ Session management (JWT + MongoDB)  
✅ User dashboard with purchase history  
✅ Storefront with off-chain assets  
✅ Dual payment: USD (card) + USDC (crypto)  
✅ Webhook handling for payment events  
✅ Setup automation scripts  

### Key Files

**Authentication:**
- `app/api/auth/login` - User login
- `app/api/auth/logout` - User logout  
- `app/api/auth/me` - Get current user
- `lib/auth/session.ts` - Session management

**Storefront:**
- `app/store/page.tsx` - Store page
- `app/api/storefront/*` - Storefront APIs
- `lib/services/storefront.service.ts` - Storefront service

**Database:**
- `lib/db/mongodb.ts` - MongoDB connection
- `lib/models/User.ts` - User model
- `lib/models/Purchase.ts` - Purchase model
- `lib/models/SKU.ts` - SKU model

**Setup:**
- `scripts/setup.js` - Initialize Gameshift resources

## 🎯 User Flow

```
1. Login → /login
   ↓
2. Dashboard → /dashboard (see purchases)
   ↓
3. Store → /store (browse items)
   ↓
4. Purchase → Choose USD or USDC
   ↓
5. Checkout → Gameshift checkout
   ↓
6. Complete → Webhook updates status
   ↓
7. Dashboard → See new purchase
```

## 📚 Documentation

- **README.md** - Complete overview and features
- **SETUP_GUIDE.md** - Detailed setup instructions
- **ARCHITECTURE.md** - System architecture
- **DEPLOYMENT.md** - Vercel deployment guide

## 🐛 Common Issues

**"MongoDB connection failed"**
→ Check connection string, IP whitelist, password

**"User not registered"**
→ Create user via `/api/users/create` first

**"Storefront client API key missing"**
→ Add `GAMESHIFT_STOREFRONT_CLIENT_API_KEY` to `.env.local`

**"Webhook not working"**
→ Use ngrok for local dev, configure in Gameshift dashboard

## ✨ Next Steps

1. ✅ Test login flow
2. ✅ Test store browsing  
3. ✅ Test USD purchase (card)
4. ✅ Test USDC purchase (crypto)
5. ✅ Verify webhooks
6. ✅ Deploy to Vercel (see DEPLOYMENT.md)

## 🎓 For Projects Using This

This is a **reference implementation**. You can:

1. **Copy the patterns** - See how authentication, purchases, webhooks work
2. **Adapt to your needs** - Modify for your game's requirements
3. **Use as starting point** - Build your own storefront on top
4. **Learn best practices** - See how to structure Gameshift integration

All code is well-documented and follows Gameshift's recommended patterns!

