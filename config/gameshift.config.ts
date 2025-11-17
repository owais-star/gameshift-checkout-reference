export const gameshiftConfig = {
  apiKey: process.env.GAMESHIFT_API_KEY!,
  baseUrl: process.env.GAMESHIFT_BASE_URL || 'https://api.gameshift.dev',
  webhookSecret: process.env.GAMESHIFT_WEBHOOK_SECRET!,
  storefrontClientApiKey: process.env.GAMESHIFT_STOREFRONT_CLIENT_API_KEY,
};

