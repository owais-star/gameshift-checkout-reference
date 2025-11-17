# Setting Up a Gameshift User

The "User not found" error occurs because you need to create a real user in Gameshift first. The mock reference ID doesn't exist in the Gameshift system.

## Quick Setup

### Option 1: Create User via API (Recommended)

1. **Start your Next.js app:**
   ```bash
   npm run dev
   ```

2. **Create a user by calling the API:**
   
   Using curl:
   ```bash
   curl -X POST http://localhost:3000/api/users/create \
     -H "Content-Type: application/json" \
     -d '{
       "referenceId": "user-1",
       "email": "test@example.com"
     }'
   ```

   Or using PowerShell:
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:3000/api/users/create" `
     -Method POST `
     -ContentType "application/json" `
     -Body '{"referenceId":"user-1","email":"test@example.com"}'
   ```

3. **Update the mock user data:**
   
   After creating the user, the referenceId will be the same as what you passed. Update `lib/data/mockUsers.ts`:
   ```typescript
   'user-1': {
     id: 'user-1',
     gameshiftReferenceId: 'user-1', // Use the referenceId you created
   },
   ```

### Option 2: Create User via Gameshift Dashboard

1. Go to your Gameshift dashboard
2. Navigate to Users section
3. Create a new user with:
   - **Reference ID**: `user-1` (or any unique ID)
   - **Email**: `test@example.com` (or your email)
4. Copy the reference ID
5. Update `lib/data/mockUsers.ts` with the actual reference ID

### Option 3: Use Your Own Reference ID

If you already have a Gameshift user, just update `lib/data/mockUsers.ts`:

```typescript
'user-1': {
  id: 'user-1',
  gameshiftReferenceId: 'your-existing-reference-id', // Your actual Gameshift referenceId
},
```

## Important Notes

- **Reference ID must be unique** and cannot contain the "/" character
- **Email is required** when creating users
- The reference ID you use in your app must match the one in Gameshift
- In production, you'll want to store this in a database and create users when they sign up

## Testing

After setting up the user, try making a purchase again. The checkout should work now!

