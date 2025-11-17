# Deployment Guide - Vercel + MongoDB Atlas

This guide walks you through deploying the Gameshift Storefront Demo to Vercel with MongoDB Atlas.

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- MongoDB Atlas account (free tier works)
- Gameshift API keys

## Step 1: Set Up MongoDB Atlas

### 1.1 Create Cluster

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up or log in
3. Click "Create" → "Cluster"
4. Choose **M0 (Free)** tier
5. Select region (choose closest to your users)
6. Click "Create Cluster" (takes ~5 minutes)

### 1.2 Create Database User

1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and **strong password**
5. **Save password securely** - you'll need it for connection string
6. Set privileges: "Atlas admin" (for demo) or custom role
7. Click "Add User"

### 1.3 Configure Network Access

1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. For demo: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific IPs or Vercel IP ranges
5. Click "Confirm"

### 1.4 Get Connection String

1. Go to "Database" → "Connect"
2. Click "Connect your application"
3. Choose "Node.js" and version "5.5 or later"
4. Copy connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with your database name (e.g., `gameshift-demo`)

Example:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/gameshift-demo?retryWrites=true&w=majority
```

## Step 2: Prepare GitHub Repository

### 2.1 Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - Gameshift Storefront Demo"
git branch -M main
git remote add origin https://github.com/yourusername/gameshift-demo.git
git push -u origin main
```

### 2.2 Create .env.example

Create `.env.example` (without sensitive values):

```env
GAMESHIFT_API_KEY=
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=
GAMESHIFT_BASE_URL=https://api.gameshift.dev
GAMESHIFT_WEBHOOK_SECRET=
MONGODB_URI=
MONGODB_DB_NAME=gameshift-demo
JWT_SECRET=
NEXT_PUBLIC_APP_URL=
```

## Step 3: Deploy to Vercel

### 3.1 Import Project

1. Go to https://vercel.com
2. Sign up or log in
3. Click "Add New" → "Project"
4. Import your GitHub repository
5. Vercel will auto-detect Next.js

### 3.2 Configure Environment Variables

In Vercel project settings → "Environment Variables", add:

```
GAMESHIFT_API_KEY=your_api_key
GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_storefront_client_api_key
GAMESHIFT_BASE_URL=https://api.gameshift.dev
GAMESHIFT_WEBHOOK_SECRET=your_webhook_secret
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gameshift-demo
MONGODB_DB_NAME=gameshift-demo
JWT_SECRET=your-random-secret-key-here
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

**Important:**
- Add to **Production**, **Preview**, and **Development** environments
- `NEXT_PUBLIC_APP_URL` should be your Vercel deployment URL
- Generate `JWT_SECRET` using: `openssl rand -base64 32`

### 3.3 Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. Your app will be live at `https://your-app.vercel.app`

## Step 4: Configure Gameshift Webhook

### 4.1 Get Webhook URL

Your webhook URL will be:
```
https://your-app.vercel.app/api/webhooks/payments
```

### 4.2 Configure in Gameshift

1. Go to Gameshift dashboard
2. Navigate to Webhooks section
3. Create new webhook:
   - **URL**: `https://your-app.vercel.app/api/webhooks/payments`
   - **Environment**: Production
   - **Events**: Select `payment.initiated`, `payment.completed`, `payment.failed`
4. Copy webhook secret
5. Add to Vercel environment variables: `GAMESHIFT_WEBHOOK_SECRET`

### 4.3 Update Vercel Environment

1. Go to Vercel project → Settings → Environment Variables
2. Update `GAMESHIFT_WEBHOOK_SECRET` with the secret from Gameshift
3. Redeploy (or it will auto-update)

## Step 5: Run Setup Script

### 5.1 Option 1: Run Locally

```bash
# Set environment variables
export GAMESHIFT_API_KEY=your_key
export GAMESHIFT_STOREFRONT_CLIENT_API_KEY=your_key
# ... etc

# Run setup
npm run setup
```

### 5.2 Option 2: Use Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Link to project
vercel link

# Pull environment variables
vercel env pull .env.local

# Run setup
npm run setup
```

### 5.3 Option 3: Manual Setup via API

After deployment, you can create inventories and SKUs via the deployed API:

```bash
# Create inventory
curl -X POST https://your-app.vercel.app/api/storefront/inventory \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Power-Up Pack",
    "description": "A powerful item",
    "imageUrl": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop",
    "maxQuantity": 100
  }'
```

## Step 6: Verify Deployment

### 6.1 Test Login

1. Go to `https://your-app.vercel.app/login`
2. Create a test user or login
3. Verify redirects work

### 6.2 Test Store

1. Go to `https://your-app.vercel.app/store`
2. Verify items load
3. Test purchase flow

### 6.3 Test Webhooks

1. Make a test purchase
2. Check Vercel function logs
3. Verify webhook is received
4. Check MongoDB for updated purchase status

## Step 7: Post-Deployment

### 7.1 Monitor Logs

- Vercel Dashboard → Functions → View logs
- Check for errors or warnings
- Monitor API response times

### 7.2 Set Up Monitoring (Optional)

**Recommended Services:**
- **Sentry** - Error tracking
- **Vercel Analytics** - Performance monitoring
- **MongoDB Atlas Monitoring** - Database metrics

### 7.3 Database Indexes

Create indexes in MongoDB Atlas for better performance:

```javascript
// In MongoDB Atlas → Collections → Indexes

// Users collection
db.users.createIndex({ "gameshiftReferenceId": 1 }, { unique: true })
db.users.createIndex({ "email": 1 }, { unique: true })

// Purchases collection
db.purchases.createIndex({ "userId": 1 })
db.purchases.createIndex({ "paymentId": 1 }, { unique: true })
db.purchases.createIndex({ "status": 1 })

// SKUs collection
db.skus.createIndex({ "gameshiftSkuId": 1 }, { unique: true })
```

## Troubleshooting

### Build Fails

**Error: "Module not found"**
- Check all dependencies are in `package.json`
- Verify imports are correct
- Check Node.js version (should be 18+)

**Error: "Environment variable not found"**
- Verify all env vars are set in Vercel
- Check variable names match exactly
- Redeploy after adding variables

### Runtime Errors

**Error: "MongoDB connection failed"**
- Verify `MONGODB_URI` is correct
- Check IP whitelist in MongoDB Atlas
- Verify database user password is correct
- Check cluster is not paused

**Error: "Gameshift API error"**
- Verify API keys are correct
- Check API key has proper permissions
- Verify base URL is correct

### Webhook Not Working

**Webhook not receiving events:**
- Verify webhook URL is publicly accessible
- Check webhook secret matches
- Verify webhook is enabled in Gameshift
- Check Vercel function logs

## Production Checklist

Before going live:

- [ ] All environment variables configured
- [ ] MongoDB IP whitelist configured (not 0.0.0.0/0)
- [ ] Webhook configured with production URL
- [ ] JWT_SECRET is strong and random
- [ ] Database indexes created
- [ ] Error monitoring set up
- [ ] Test complete purchase flow
- [ ] Test webhook handling
- [ ] Verify HTTPS is enabled (Vercel does this automatically)
- [ ] Review security settings

## Cost Estimation

### Free Tier Limits

**Vercel:**
- 100 GB bandwidth/month
- 100 serverless function hours/month
- Unlimited requests (with limits)

**MongoDB Atlas:**
- 512 MB storage
- Shared cluster
- Basic monitoring

**Gameshift:**
- Check Gameshift pricing

### Scaling Considerations

If you exceed free tiers:
- **Vercel Pro**: $20/month (more bandwidth, better performance)
- **MongoDB M10**: $57/month (2 GB storage, dedicated cluster)
- Consider caching to reduce API calls

## Maintenance

### Regular Tasks

1. **Monitor MongoDB usage** - Check storage and connections
2. **Review Vercel logs** - Check for errors
3. **Update dependencies** - Keep packages up to date
4. **Backup database** - MongoDB Atlas has automatic backups
5. **Review security** - Check for exposed secrets

### Updates

To update the deployment:

```bash
git push origin main
# Vercel will auto-deploy
```

Or manually trigger:
- Vercel Dashboard → Deployments → Redeploy

## Support Resources

- [Vercel Documentation](https://vercel.com/docs)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com)
- [Gameshift Documentation](https://docs.gameshift.dev)
- [Next.js Documentation](https://nextjs.org/docs)

