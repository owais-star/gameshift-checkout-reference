'use client';

import { useState, useEffect } from 'react';
import { StorefrontPurchaseFlow } from '@/components/StorefrontPurchaseFlow';
import { getValidImageUrl } from '@/lib/utils/image-urls';

interface Inventory {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  currentQuantity: number;
}

interface SKU {
  id: string;
  name: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
  inventory: {
    type: string;
    id: string;
  };
}

export default function StorefrontPage() {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [skus, setSKUs] = useState<SKU[]>([]);
  const [selectedSKU, setSelectedSKU] = useState<SKU | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  // Load sample inventory and SKU on mount
  useEffect(() => {
    loadSampleData();
  }, []);

  const loadSampleData = async () => {
    setLoading(true);
    try {
      // Create a sample inventory
      // Using a real image URL that Gameshift can validate
      const inventoryResponse = await fetch('/api/storefront/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Power-Up Pack',
          description: 'A powerful item that enhances your gameplay',
          imageUrl: getValidImageUrl(0),
          maxQuantity: 100,
        }),
      });

      if (!inventoryResponse.ok) {
        const errorData = await inventoryResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to create inventory: ${inventoryResponse.statusText}`);
      }

      const inventory = await inventoryResponse.json();
      console.log('Inventory created:', inventory); // Debug log
      setInventories([inventory]);

      // Create a SKU with USDC price
      const skuResponse = await fetch('/api/storefront/skus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Power-Up Pack',
          price: {
            currencyId: 'USDC',
            naturalAmount: '2.5',
          },
          inventory: {
            type: 'OffChainAsset',
            id: inventory.id,
          },
        }),
      });

      if (!skuResponse.ok) {
        throw new Error('Failed to create SKU');
      }

      const sku = await skuResponse.json();
      console.log('SKU created:', sku); // Debug log
      setSKUs([sku]);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load storefront');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading storefront...</div>
      </div>
    );
  }

  if (selectedSKU) {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setSelectedSKU(null)}
            className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            ← Back to Storefront
          </button>
          <StorefrontPurchaseFlow
            skuId={selectedSKU.id}
            skuName={selectedSKU.name}
            price={selectedSKU.price}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Gameshift Storefront - Off-Chain Assets
        </h1>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skus.map((sku) => {
            // Safely get inventory ID - handle different API response structures
            const inventoryId = sku.inventory?.id || (sku.inventory as any)?.assetInventoryId;
            const inventory = inventoryId 
              ? inventories.find((inv) => inv.id === inventoryId)
              : null;
            
            return (
              <div
                key={sku.id}
                className="border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white"
                onClick={() => setSelectedSKU(sku)}
              >
                {inventory?.imageUrl && (
                  <img
                    src={inventory.imageUrl}
                    alt={sku.name}
                    className="w-full h-48 object-cover rounded mb-4"
                  />
                )}
                <h3 className="text-xl font-semibold mb-2 text-gray-800">{sku.name}</h3>
                {inventory?.description && (
                  <p className="text-gray-600 mb-4 text-sm">{inventory.description}</p>
                )}
                {!inventory && (
                  <p className="text-gray-500 mb-4 text-sm italic">
                    Inventory details loading...
                  </p>
                )}
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-lg font-bold text-blue-600">
                      {sku.price?.naturalAmount || 'N/A'} {sku.price?.currencyId || ''}
                    </div>
                    {inventory && (
                      <div className="text-sm text-gray-500">
                        {inventory.currentQuantity} in stock
                      </div>
                    )}
                  </div>
                  <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                    Buy Now
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {skus.length === 0 && !error && (
          <div className="text-center py-12 text-gray-500">
            No items available. Click "Load Sample Data" to create a test item.
          </div>
        )}
      </div>
    </main>
  );
}

