# Setup Guide - Gameshift Storefront Demo

This guide walks you through setting up the complete Gameshift storefront demo from scratch.

## Step 1: Prerequisites

### 1.1 Gameshift Account Setup

1. **Create Gameshift Account**:
   - Go to https://gameshift.dev
   - Sign up for an account
   - Create a project/game

2. **Get API Keys**:
   - Main API Key: Found in Gameshift dashboard
   - Storefront Client API Key: Found in storefront settings
   - Webhook Secret: Generated when creating webhook

### 1.2 MongoDB Atlas Setup

1. **Create MongoDB Atlas Account**:
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up (free tier available)

2. **Create Cluster**:
   - Click "Create Cluster"
   - Choose free tier (M0)
   - Select region closest to you
   - Wait for cluster creation (~5 minutes)

3. **Get Connection String**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your database user password

4. **Configure Network Access**:
   - Go to "Network Access"
   - Add IP address: `0.0.0.0/0` (for demo, or specific IPs for production)
   - Click "Add IP Address"

5. **Create Database User**:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username and password
   - Save credentials securely

## Step 2: Project Setup

### 2.1 Install Dependencies

```bash
npm install
```

### 2.2 Configure Environment Variables

Create `.env.local` file:

```env
# Gameshift Configuration
GAMESHIFT_API_KEY=your_gameshift_api_key_here
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_storefront_client_api_key_here
GAMESHIFT_BASE_URL=https://api.gameshift.dev
GAMESHIFT_WEBHOOK_SECRET=your_webhook_secret_here

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB_NAME=gameshift-demo

# JWT Secret (generate a random string)
# You can use: openssl rand -base64 32
JWT_SECRET=your-random-secret-key-here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2.3 Generate JWT Secret

```bash
# On Linux/Mac
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

## Step 3: Initialize Gameshift Resources

### 3.1 Run Setup Script

```bash
npm run setup
```

This will:
- Create sample inventories in Gameshift
- Create SKUs with USD and USDC pricing
- Output summary of created resources

### 3.2 Verify Setup

Check the console output for:
- ✅ Number of inventories created
- ✅ Number of SKUs created
- ⚠️ Any errors (if any)

## Step 4: Create a Test User

### 4.1 Create User in Gameshift

**Option 1: Via API**
```bash
curl -X POST http://localhost:3000/api/users/create \
  -H "Content-Type: application/json" \
  -d '{
    "referenceId": "test-user-1",
    "email": "test@example.com"
  }'
```

**Option 2: Via Gameshift Dashboard**
- Go to Users section
- Create new user
- Note the reference ID

### 4.2 Test Login

1. Start the app: `npm run dev`
2. Go to http://localhost:3000/login
3. Enter:
   - Email: `test@example.com`
   - Reference ID: `test-user-1` (or your created user's ID)
4. Click "Login"

## Step 5: Configure Webhooks (Optional but Recommended)

### 5.1 For Local Development

1. **Install ngrok**:
   ```bash
   # Download from https://ngrok.com/download
   # Or: npm install -g ngrok
   ```

2. **Start ngrok**:
   ```bash
   ngrok http 3000
   ```

3. **Copy HTTPS URL** (e.g., `https://abc123.ngrok.io`)

4. **Configure in Gameshift Dashboard**:
   - Go to Webhooks section
   - Create new webhook
   - URL: `https://abc123.ngrok.io/api/webhooks/payments`
   - Events: Select `payment.initiated`, `payment.completed`, `payment.failed`
   - Copy webhook secret
   - Add to `.env.local`: `GAMESHIFT_WEBHOOK_SECRET=your_secret`

### 5.2 For Production

1. Deploy to Vercel (see Deployment section)
2. Configure webhook URL: `https://your-domain.com/api/webhooks/payments`
3. Add webhook secret to Vercel environment variables

## Step 6: Test the Complete Flow

### 6.1 Login
1. Go to `/login`
2. Enter credentials
3. Should redirect to `/dashboard`

### 6.2 Browse Store
1. Go to `/store`
2. See available items
3. Each item should show USD and USDC options

### 6.3 Make a Purchase
1. Click "Buy Now" on an item
2. Choose payment method (USD or USDC)
3. Complete checkout
4. Return to dashboard
5. Verify purchase appears in history

## Step 7: Verify Database

### 7.1 Check MongoDB Atlas

1. Go to MongoDB Atlas dashboard
2. Click "Browse Collections"
3. Verify collections:
   - `users` - Should have your test user
   - `purchases` - Should have purchase records
   - `skus` - Should have cached SKU data

## Troubleshooting

### Setup Script Fails

**Error: "GAMESHIFT_API_KEY is required"**
- Check `.env.local` exists
- Verify variable names match exactly
- Restart terminal/IDE after creating `.env.local`

**Error: "Failed to create inventory"**
- Verify API key is correct
- Check storefront client API key
- Verify image URL is valid (must be publicly accessible)

### MongoDB Connection Issues

**Error: "MongoDB connection failed"**
- Verify connection string format
- Check username/password are correct
- Verify IP is whitelisted in MongoDB Atlas
- Check cluster is running (not paused)

### Login Issues

**Error: "User not registered with Gameshift"**
- Create user first via `/api/users/create`
- Or use existing Gameshift reference ID
- Verify reference ID is correct

### Purchase Issues

**Error: "Not authenticated"**
- Make sure you're logged in
- Check session cookie exists
- Try logging out and back in

**Error: "Failed to purchase SKU"**
- Verify storefront client API key
- Check SKU ID is correct
- Verify user has valid Gameshift reference ID

## Next Steps

After setup is complete:

1. ✅ Test login flow
2. ✅ Test store browsing
3. ✅ Test purchase with USD (card)
4. ✅ Test purchase with USDC (crypto)
5. ✅ Verify webhooks are working
6. ✅ Check dashboard shows purchases

## Customization

### Add More Items

Edit `scripts/setup.js`:
```javascript
const SAMPLE_ITEMS = [
  // Add your items here
  {
    name: 'Your Item',
    description: 'Description',
    imageUrl: 'https://...',
    maxQuantity: 100,
    skus: [
      { name: 'Item (USD)', price: { currencyId: 'USD', naturalAmount: '10.00' } },
      { name: 'Item (USDC)', price: { currencyId: 'USDC', naturalAmount: '10.00' } },
    ],
  },
];
```

Then run: `npm run setup`

### Change Database

To use a different database:
1. Update `lib/db/mongodb.ts` with your database connection
2. Update models if schema differs
3. Update environment variables

## Production Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Set `NEXT_PUBLIC_APP_URL` to production URL
- [ ] Configure MongoDB IP whitelist (remove 0.0.0.0/0)
- [ ] Set up webhook with production URL
- [ ] Enable HTTPS (Vercel does this automatically)
- [ ] Review security settings
- [ ] Set up error monitoring
- [ ] Configure logging

## Support

For issues:
1. Check this guide
2. Check main README.md
3. Review Gameshift documentation
4. Check MongoDB Atlas status

