/**
 * Cleanup script to remove old SKUs and store items from MongoDB
 * Run with: node scripts/cleanup-db.js
 * 
 * This script:
 * 1. Clears old SKUs from MongoDB
 * 2. Clears old store items from MongoDB
 * 3. Optionally clears all purchases (commented out for safety)
 */

const { MongoClient } = require('mongodb');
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

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'gameshift-demo';

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is required');
  process.exit(1);
}

async function cleanupDatabase() {
  let client;
  
  try {
    console.log('🧹 MongoDB Cleanup Script\n');
    console.log(`📍 Database: ${MONGODB_DB_NAME}\n`);

    // Connect to MongoDB
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('✅ Connected to MongoDB\n');

    const db = client.db(MONGODB_DB_NAME);

    // Clean up SKUs collection
    const skusCollection = db.collection('skus');
    const skuCount = await skusCollection.countDocuments();
    console.log(`📋 Found ${skuCount} SKUs in database`);
    
    if (skuCount > 0) {
      const result = await skusCollection.deleteMany({});
      console.log(`✅ Deleted ${result.deletedCount} SKUs from database`);
    }

    // Clean up storeItems collection
    const storeItemsCollection = db.collection('storeItems');
    const storeItemCount = await storeItemsCollection.countDocuments();
    console.log(`📋 Found ${storeItemCount} store items in database`);
    
    if (storeItemCount > 0) {
      const result = await storeItemsCollection.deleteMany({});
      console.log(`✅ Deleted ${result.deletedCount} store items from database`);
    }

    // Optional: Clean up purchases (commented out for safety)
    // Uncomment if you want to clear purchase history
    /*
    const purchasesCollection = db.collection('purchases');
    const purchaseCount = await purchasesCollection.countDocuments();
    console.log(`📋 Found ${purchaseCount} purchases in database`);
    
    if (purchaseCount > 0) {
      const result = await purchasesCollection.deleteMany({});
      console.log(`✅ Deleted ${result.deletedCount} purchases from database`);
    }
    */

    console.log('\n✨ Database cleanup complete!');
    console.log('\n📝 Next steps:');
    console.log('   1. Run setup script: npm run setup');
    console.log('   2. Refresh the store page');
    console.log('   3. Items should now show 0.1 price');

  } catch (error) {
    console.error('❌ Cleanup error:', error);
    throw error;
  } finally {
    if (client) {
      await client.close();
      console.log('\n🔌 Disconnected from MongoDB');
    }
  }
}

cleanupDatabase().catch((error) => {
  console.error('\n❌ Cleanup failed:', error);
  process.exit(1);
});

