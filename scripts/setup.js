/**
 * Setup script to initialize Gameshift resources
 * Run with: npm run setup
 * 
 * This script:
 * 1. Creates sample inventories in Gameshift
 * 2. Creates SKUs with pricing (USD and USDC)
 * 3. Outputs configuration information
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

if (!GAMESHIFT_STOREFRONT_CLIENT_API_KEY) {
  console.error('❌ GAMESHIFT_STOREFRONT_CLIENT_API_KEY is required');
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

// Unlimited supply constant - use for items with no stock limit
const UNLIMITED_SUPPLY = 999999;

const SAMPLE_ITEMS = [
  {
    name: 'Power-Up Pack',
    description: 'A powerful item that enhances your gameplay',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop',
    maxQuantity: UNLIMITED_SUPPLY, // Unlimited supply - always available
    skus: [
      // Note: Gameshift storefront API only supports crypto currencies (USDC, SOL, etc.)
      // USD payments need to use the regular checkout API, not storefront
      // For now, we'll only create USDC SKUs for storefront
      {
        name: 'Power-Up Pack',
        price: { currencyId: 'USDC', naturalAmount: '0.1' },
      },
    ],
  },
  {
    name: 'Health Potion',
    description: 'Restores health points - unlimited supply',
    imageUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=300&h=300&fit=crop',
    maxQuantity: UNLIMITED_SUPPLY, // Unlimited supply - always available
    skus: [
      {
        name: 'Health Potion',
        price: { currencyId: 'USDC', naturalAmount: '0.1' },
      },
    ],
  },
  // Example: Limited edition item (uncomment to add)
  // {
  //   name: 'Rare Collectible',
  //   description: 'Limited edition item - only 100 available',
  //   imageUrl: 'https://images.unsplash.com/photo-...',
  //   maxQuantity: 100, // Limited supply
  //   skus: [
  //     {
  //       name: 'Rare Collectible',
  //       price: { currencyId: 'USDC', naturalAmount: '5.0' },
  //     },
  //   ],
  // },
];

async function createInventory(item) {
  try {
    console.log(`\n📦 Creating inventory: ${item.name}...`);
    const response = await storefrontAxiosInstance.post('/nx/storefront/inventory/OffChainAsset', {
      name: item.name,
      description: item.description,
      imageUrl: item.imageUrl,
      maxQuantity: item.maxQuantity,
    });

    console.log(`✅ Inventory created: ${response.data.id}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      console.error(`❌ Error creating inventory: ${error.response.data?.message || error.message}`);
    } else {
      console.error(`❌ Error creating inventory: ${error.message}`);
    }
    throw error;
  }
}

async function createSKU(inventoryId, sku) {
  try {
    console.log(`  📋 Creating SKU: ${sku.name} (${sku.price.currencyId} ${sku.price.naturalAmount})...`);
    const response = await axiosInstance.post('/nx/storefront/skus', {
      name: sku.name,
      price: sku.price,
      inventory: {
        type: 'OffChainAsset',
        id: inventoryId,
      },
    });

    console.log(`  ✅ SKU created: ${response.data.id} (${sku.price.currencyId} ${sku.price.naturalAmount})`);
    return response.data;
  } catch (error) {
    if (error.response) {
      const errorMessage = error.response.data?.message || error.response.data?.error || error.message;
      const errorDetails = error.response.data ? JSON.stringify(error.response.data, null, 2) : '';
      console.error(`  ❌ Error creating SKU: ${errorMessage}`);
      if (errorDetails && errorDetails !== '{}') {
        console.error(`  📄 Error details: ${errorDetails}`);
      }
    } else {
      console.error(`  ❌ Error creating SKU: ${error.message}`);
    }
    throw error;
  }
}

async function setup() {
  console.log('🚀 Starting Gameshift Storefront Setup (Hybrid Payment)...\n');
  console.log(`📍 API Base URL: ${GAMESHIFT_BASE_URL}\n`);
  console.log('📝 Note: USD payments use regular checkout API, USDC uses storefront API\n');

  const results = {
    inventories: [],
    skus: [],
    errors: [],
  };

  for (const item of SAMPLE_ITEMS) {
    try {
      const inventory = await createInventory(item);
      results.inventories.push(inventory);

      // Only create USDC SKU (USD not supported in storefront API)
      // USD payments will use regular checkout API with itemId
      for (const sku of item.skus) {
        // Skip USD SKUs - they're not supported in storefront API
        if (sku.price.currencyId === 'USD') {
          console.log(`  ⏭️  Skipping USD SKU (not supported in storefront API)`);
          console.log(`     USD payments will use regular checkout API with itemId: ${inventory.id}`);
          continue;
        }

        try {
          const createdSKU = await createSKU(inventory.id, sku);
          results.skus.push(createdSKU);
        } catch (error) {
          const errorMsg = error.response?.data?.message || error.response?.data?.error || error.message;
          const statusCode = error.response?.status || 'N/A';
          results.errors.push({ 
            type: 'SKU', 
            item: `${sku.name} (${sku.price.currencyId})`, 
            error: `${errorMsg} (Status: ${statusCode})` 
          });
        }
      }
    } catch (error) {
      results.errors.push({ type: 'Inventory', item: item.name, error: error.message });
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Setup Summary');
  console.log('='.repeat(50));
  console.log(`✅ Inventories created: ${results.inventories.length}`);
  console.log(`✅ SKUs created: ${results.skus.length}`);
  
  if (results.errors.length > 0) {
    console.log(`\n⚠️  Errors: ${results.errors.length}`);
    results.errors.forEach((err) => {
      console.log(`   - ${err.type}: ${err.item} - ${err.error}`);
    });
  }

  console.log('\n✨ Setup complete!');
  
  console.log('\n💡 Hybrid Payment Strategy:');
  console.log('   ✅ USD (Card) → Uses regular checkout API (/api/checkout/create)');
  console.log('   ✅ USDC (Crypto) → Uses storefront API (/api/storefront/purchase)');
  console.log('   ✅ Both create purchase records in MongoDB');
  console.log('   ✅ Both support off-chain asset purchases');
  
  if (results.errors.length > 0) {
    console.log('\n⚠️  Errors occurred during setup:');
    results.errors.forEach((err) => {
      console.log(`   - ${err.type}: ${err.item} - ${err.error}`);
    });
  }
  
  console.log('\n📝 Next steps:');
  console.log('   1. Make sure MongoDB is configured (MONGODB_URI in .env.local)');
  console.log('   2. Start the app: npm run dev');
  console.log('   3. Visit http://localhost:3000/login');
  console.log('   4. Create a user or login with existing Gameshift reference ID');
  console.log('   5. Visit /store to see items with both payment options');
}

setup().catch((error) => {
  console.error('\n❌ Setup failed:', error);
  process.exit(1);
});

