# Webhook Testing Guide

## Quick Setup for Local Testing

### Using ngrok (Requires Free Account)

1. **Sign up for ngrok (free):**
   - Go to https://dashboard.ngrok.com/signup
   - Create a free account

2. **Get your authtoken:**
   - After signing up, go to https://dashboard.ngrok.com/get-started/your-authtoken
   - Copy your authtoken

3. **Configure ngrok:**
   ```bash
   ngrok config add-authtoken YOUR_AUTHTOKEN_HERE
   ```

4. **Start your Next.js app:**
   ```bash
   npm run dev
   ```

5. **Start ngrok in a new terminal:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the forwarding URL:**
   - You'll see something like: `Forwarding https://abc123.ngrok.io -> http://localhost:3000`
   - Copy the HTTPS URL (the one starting with `https://`)

5. **Use in Gameshift dashboard:**
   - Webhook URL: `https://abc123.ngrok.io/api/webhooks/payments`
   - Select "Development" environment
   - Select event types: `payment.initiated`, `payment.completed`, `payment.failed`

6. **Get webhook secret:**
   - After creating the webhook, copy the webhook secret
   - Add to `.env.local`: `GAMESHIFT_WEBHOOK_SECRET=your_secret_here`

### Testing the Webhook

You can test if your webhook is working by:

1. Making a test purchase in your app
2. Checking the terminal/console for webhook logs
3. Using ngrok's web interface: http://127.0.0.1:4040 (shows all requests)

### Alternative: localtunnel (No Signup Required) ⭐ Recommended for Quick Testing

**localtunnel** works immediately without any signup:

```bash
# Install globally
npm install -g localtunnel

# Run tunnel (in a new terminal while your app is running)
lt --port 3000
```

You'll get a URL like: `https://random-name.loca.lt`
Use this in Gameshift: `https://random-name.loca.lt/api/webhooks/payments`

**Note:** The URL changes each time, but it works immediately without signup!

### Alternative: Cloudflare Tunnel (No Signup Required)

Cloudflare's tunnel also works without signup:

```bash
# Windows: Download from https://github.com/cloudflare/cloudflared/releases
# Extract and add to PATH, or use full path

# Run tunnel
cloudflared tunnel --url http://localhost:3000
```

### Alternative: serveo.net (No Installation)

If you have SSH installed (Windows 10+ has it):

```bash
ssh -R 80:localhost:3000 serveo.net
```

This gives you a public URL immediately.

## Quick Start (No Signup Required)

**Fastest option - use localtunnel:**

```powershell
# In PowerShell
npm install -g localtunnel
lt --port 3000
```

Copy the URL it gives you and use it in Gameshift dashboard!

## Troubleshooting

- **Webhook not receiving events:** Check that your URL is publicly accessible (test by opening it in a browser)
- **Invalid signature error:** Ensure `GAMESHIFT_WEBHOOK_SECRET` matches the secret from Gameshift dashboard
- **Connection refused:** Make sure your Next.js app is running on port 3000
- **ngrok session expired:** Free ngrok sessions expire. Restart ngrok to get a new URL (you'll need to update it in Gameshift)
- **localtunnel URL changes:** Each time you restart localtunnel, you get a new URL. Update it in Gameshift dashboard

