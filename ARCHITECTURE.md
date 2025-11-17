# Architecture Documentation

## System Overview

This is a complete reference implementation of a game store using Gameshift's storefront API. It demonstrates how to build a production-ready storefront with user authentication, inventory management, and dual payment processing.

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: MongoDB Atlas (cloud-hosted)
- **Authentication**: JWT-based sessions
- **Payment Processing**: Gameshift API
- **Deployment**: Vercel (serverless)

## Architecture Layers

### 1. Presentation Layer (Frontend)

**Pages:**
- `/login` - User authentication
- `/dashboard` - User dashboard with purchases
- `/store` - Storefront with available items

**Components:**
- `LoginForm` - Handles user login
- `UserDashboard` - Displays user info and purchases
- `StorefrontPurchaseFlow` - Purchase flow component
- `CheckoutWebView` - Gameshift checkout iframe

### 2. API Layer (Backend)

**Authentication APIs:**
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

**Storefront APIs:**
- `POST /api/storefront/inventory` - Create inventory
- `POST /api/storefront/skus` - Create SKU
- `GET /api/storefront/skus/list` - List SKUs
- `POST /api/storefront/purchase` - Purchase SKU

**Data APIs:**
- `GET /api/purchases` - Get user purchases

**Webhook APIs:**
- `POST /api/webhooks/payments` - Handle payment webhooks

### 3. Service Layer

**Gameshift Service** (`lib/services/gameshift.service.ts`):
- User management
- Payment creation
- Asset minting

**Storefront Service** (`lib/services/storefront.service.ts`):
- Inventory management
- SKU management
- Purchase processing

### 4. Data Layer

**Database Models:**
- `User` - User accounts
- `Purchase` - Purchase records
- `SKU` - Cached SKU data

**Database Operations:**
- User CRUD
- Purchase tracking
- SKU caching

## Data Flow

### User Login Flow

```
1. User submits login form
   ↓
2. POST /api/auth/login
   ↓
3. Create/update user in MongoDB
   ↓
4. Create JWT session token
   ↓
5. Set session cookie
   ↓
6. Redirect to /dashboard
```

### Purchase Flow

```
1. User selects item in store
   ↓
2. User clicks "Purchase"
   ↓
3. POST /api/storefront/purchase
   ↓
4. Verify session (authentication)
   ↓
5. Get user from database
   ↓
6. Call Gameshift purchaseSKU API
   ↓
7. Store purchase record in MongoDB (status: PENDING)
   ↓
8. Return checkout URL
   ↓
9. User completes payment in Gameshift checkout
   ↓
10. Gameshift sends webhook
    ↓
11. POST /api/webhooks/payments
    ↓
12. Update purchase status in MongoDB (status: COMPLETED)
    ↓
13. User sees updated purchase in dashboard
```

### Webhook Flow

```
1. Payment event occurs in Gameshift
   ↓
2. Gameshift sends webhook to /api/webhooks/payments
   ↓
3. Verify webhook signature
   ↓
4. Handle event type:
   - payment.initiated → Update to PENDING
   - payment.completed → Update to COMPLETED
   - payment.failed → Update to FAILED
   ↓
5. Update MongoDB purchase record
```

## Database Schema

### Users Collection

```typescript
{
  _id: ObjectId,
  email: string,                    // User email
  gameshiftReferenceId: string,     // Gameshift user ID
  gameshiftWalletAddress?: string, // User's wallet address
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `gameshiftReferenceId` (unique)
- `email` (unique)

### Purchases Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,                 // Reference to users._id
  gameshiftReferenceId: string,    // Gameshift user ID
  skuId: string,                    // SKU identifier
  skuName: string,                  // SKU name
  paymentId: string,                // Gameshift payment ID
  paymentType: string,              // 'StorefrontPurchase'
  currencyId: string,               // 'USD' or 'USDC'
  amount: string,                   // Payment amount
  status: string,                   // 'PENDING' | 'COMPLETED' | 'FAILED'
  quantity: number,                 // Quantity purchased
  createdAt: Date,
  completedAt?: Date
}
```

**Indexes:**
- `userId`
- `paymentId` (unique)
- `gameshiftReferenceId`
- `status`

### SKUs Collection (Cache)

```typescript
{
  _id: ObjectId,
  gameshiftSkuId: string,           // Gameshift SKU ID
  name: string,
  price: {
    currencyId: string,
    naturalAmount: string
  },
  inventoryId: string,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `gameshiftSkuId` (unique)
- `inventoryId`

## Security Considerations

### Authentication
- JWT tokens stored in HTTP-only cookies
- Tokens expire after 7 days
- Session verification on protected routes

### Webhook Security
- Signature verification using HMAC SHA-256
- Webhook secret stored in environment variables
- Timing-safe comparison to prevent timing attacks

### API Security
- Session-based authentication for API routes
- Input validation on all endpoints
- Error messages don't expose sensitive information

## Scalability

### Database
- MongoDB Atlas scales automatically
- Indexes on frequently queried fields
- Connection pooling for serverless

### API Routes
- Stateless API design
- Serverless functions (Vercel)
- Automatic scaling

### Caching
- SKU data cached in MongoDB
- Reduces API calls to Gameshift
- Can be extended with Redis for production

## Error Handling

### API Errors
- Consistent error response format
- Proper HTTP status codes
- Error logging for debugging

### Payment Errors
- Failed payments tracked in database
- User-friendly error messages
- Retry mechanisms (manual)

## Monitoring & Logging

### Recommended Additions
- Error tracking (Sentry, LogRocket)
- Analytics (Google Analytics, Mixpanel)
- Performance monitoring (Vercel Analytics)
- Database monitoring (MongoDB Atlas)

## Deployment Architecture

### Vercel Deployment

```
┌─────────────┐
│   Vercel    │
│   Edge      │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌──────────────┐
│  Next.js    │─────▶│  MongoDB     │
│  API Routes │      │  Atlas      │
└──────┬──────┘      └──────────────┘
       │
       ▼
┌─────────────┐
│  Gameshift  │
│    API      │
└─────────────┘
```

### Environment Variables

All sensitive data stored in Vercel environment variables:
- API keys
- Database credentials
- JWT secrets
- Webhook secrets

## Future Enhancements

### Recommended Additions
1. **Refresh Tokens** - For better session management
2. **Rate Limiting** - Prevent abuse
3. **Email Notifications** - Purchase confirmations
4. **Admin Dashboard** - Manage inventory and SKUs
5. **Analytics** - Track sales and user behavior
6. **Search & Filters** - Enhanced store browsing
7. **Wishlist** - Save items for later
8. **Reviews** - User reviews for items

## Performance Optimizations

### Current
- Database indexes on key fields
- Connection pooling
- SKU caching

### Recommended
- Redis for session storage
- CDN for static assets
- Database query optimization
- API response caching

## Testing Strategy

### Unit Tests
- Service layer functions
- Database models
- Utility functions

### Integration Tests
- API endpoints
- Database operations
- Gameshift API integration

### E2E Tests
- Complete user flows
- Purchase flows
- Webhook handling

## API Rate Limits

### Gameshift API
- Check Gameshift documentation for rate limits
- Implement retry logic with exponential backoff
- Cache responses when possible

### MongoDB
- Connection limits on free tier
- Monitor connection usage
- Optimize queries

## Cost Considerations

### Free Tier Limits
- **MongoDB Atlas**: 512MB storage, shared cluster
- **Vercel**: 100GB bandwidth, 100 hours serverless
- **Gameshift**: Check pricing tiers

### Scaling Costs
- MongoDB: Upgrade to paid tier for more storage/performance
- Vercel: Pro plan for more bandwidth
- Consider caching to reduce API calls

