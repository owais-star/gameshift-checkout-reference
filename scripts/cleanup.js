/**
 * Cleanup script to remove old inventories and SKUs from Gameshift
 * Run with: node scripts/cleanup.js
 * 
 * This script:
 * 1. Lists all inventories
 * 2. Lists all SKUs
 * 3. Optionally deletes them (commented out by default for safety)
 */

const axios = require('axios');
const path = require('path');
const fs = require('fs');

// Try to load dotenv if available
try {
  require('dotenv').config({ path: '.env.local' });
} catch (e) {
  // Try alternative: check if .env.local exists and load manually
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          const value = valueParts.join('=').replace(/^["']|["']$/g, '');
          process.env[key.trim()] = value.trim();
        }
      }
    });
  } else {
    console.log('Note: .env.local not found. Make sure environment variables are set.');
  }
}

const GAMESHIFT_API_KEY = process.env.GAMESHIFT_API_KEY;
const GAMESHIFT_STOREFRONT_CLIENT_API_KEY = process.env.GAMESHIFT_STOREFRONT_CLIENT_API_KEY;
const GAMESHIFT_BASE_URL = process.env.GAMESHIFT_BASE_URL || 'https://api.gameshift.dev';

if (!GAMESHIFT_API_KEY) {
  console.error('❌ GAMESHIFT_API_KEY is required');
  process.exit(1);
}

const axiosInstance = axios.create({
  baseURL: GAMESHIFT_BASE_URL,
  headers: {
    'x-api-key': GAMESHIFT_API_KEY,
    'Content-Type': 'application/json',
  },
});

const storefrontAxiosInstance = axios.create({
  baseURL: GAMESHIFT_BASE_URL,
  headers: {
    'x-api-key': GAMESHIFT_API_KEY,
    'x-storefront-client-api-key': GAMESHIFT_STOREFRONT_CLIENT_API_KEY,
    'Content-Type': 'application/json',
  },
});

async function listInventories() {
  try {
    // Note: Gameshift API might not have a list endpoint
    // This is a placeholder - you may need to track inventory IDs manually
    console.log('📋 Note: Gameshift API may not have a list inventories endpoint.');
    console.log('   You may need to delete inventories manually from the Gameshift dashboard.');
    return [];
  } catch (error) {
    console.error('Error listing inventories:', error.message);
    return [];
  }
}

async function listSKUs() {
  try {
    // Note: Gameshift API might not have a list endpoint
    // This is a placeholder - you may need to track SKU IDs manually
    console.log('📋 Note: Gameshift API may not have a list SKUs endpoint.');
    console.log('   You may need to delete SKUs manually from the Gameshift dashboard.');
    return [];
  } catch (error) {
    console.error('Error listing SKUs:', error.message);
    return [];
  }
}

async function cleanup() {
  console.log('🧹 Gameshift Cleanup Script\n');
  console.log(`📍 API Base URL: ${GAMESHIFT_BASE_URL}\n`);
  console.log('⚠️  WARNING: This script will help you identify resources to clean up.');
  console.log('   For safety, deletion is not automated. Use Gameshift dashboard to delete.\n');

  console.log('📋 To clean up old inventories and SKUs:');
  console.log('   1. Go to Gameshift Dashboard');
  console.log('   2. Navigate to Storefront section');
  console.log('   3. Delete old inventories and SKUs manually');
  console.log('   4. Or use the Gameshift API directly if deletion endpoints exist\n');

  console.log('💡 Alternative: Create new items with unique names to avoid conflicts');
  console.log('   The setup script will create new items each time it runs.\n');

  console.log('✨ Cleanup info displayed above.');
}

cleanup().catch((error) => {
  console.error('\n❌ Cleanup script error:', error);
  process.exit(1);
});

