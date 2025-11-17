'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HybridPurchaseFlow } from '@/components/HybridPurchaseFlow';
import { getValidImageUrl } from '@/lib/utils/image-urls';

interface Inventory {
  id: string;
  name: string;
  description?: string;
  imageUrl: string;
  currentQuantity: number;
  maxQuantity?: number;
}

interface SKU {
  id: string;
  gameshiftSkuId: string;
  name: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
  inventoryId: string;
}

export default function StorePage() {
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [skus, setSKUs] = useState<SKU[]>([]);
  const [selectedItem, setSelectedItem] = useState<{
    inventoryId: string;
    inventoryName: string;
    usdPrice?: string;
    usdcSkuId?: string;
    usdcPrice?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          router.push('/login');
        }
      })
      .catch(() => router.push('/login'));

    loadStoreData();
  }, [router]);

  const loadStoreData = async () => {
    setLoading(true);
    try {
      // Get SKUs from our database
      const skusResponse = await fetch('/api/storefront/skus/list');
      if (skusResponse.ok) {
        const skusData = await skusResponse.json();
        const loadedSKUs = skusData.skus || [];
        setSKUs(loadedSKUs);

        // If we have SKUs, fetch inventory details for each unique inventory ID
        if (loadedSKUs.length > 0) {
          // Extract unique inventory IDs from SKUs
          const inventoryIds = [...new Set(loadedSKUs.map((sku: SKU) => sku.inventoryId).filter(Boolean))];
          
          // Fetch inventory details from Gameshift API
          // Handle 404s gracefully - inventory might not exist or was deleted
          // Note: 404s are expected for deleted inventories, so we don't log them as errors
          const inventoryPromises = inventoryIds.map(async (inventoryId) => {
            try {
              const inventoryResponse = await fetch(`/api/storefront/inventory/${inventoryId}`);
              if (inventoryResponse.ok) {
                return await inventoryResponse.json();
              } else if (inventoryResponse.status === 404) {
                // Inventory not found - it may have been deleted
                // Silently skip (404s are expected for old/deleted inventories)
                // Optionally clean up SKUs with this invalid inventory ID in the background
                fetch(`/api/storefront/skus/cleanup?inventoryId=${inventoryId}`, {
                  method: 'DELETE',
                }).catch(() => {
                  // Ignore cleanup errors - this is a background operation
                });
                return null;
              } else {
                // Only log non-404 errors
                console.warn(`Error fetching inventory ${inventoryId}: ${inventoryResponse.status}`);
                return null;
              }
            } catch (error) {
              // Only log unexpected errors (not 404s)
              console.warn(`Error fetching inventory ${inventoryId}:`, error);
              return null;
            }
          });

          const inventoryResults = await Promise.all(inventoryPromises);
          const validInventories = inventoryResults.filter((inv): inv is Inventory => inv !== null);
          setInventories(validInventories);
          
          // Always show SKUs, even if inventory details are missing
          // The UI will use SKU data as fallback
          if (validInventories.length === 0 && loadedSKUs.length > 0) {
            console.log(`Showing ${loadedSKUs.length} SKU(s) without inventory details (inventories may have been deleted)`);
          }
        } else {
          // If no SKUs, create sample data
          await createSampleData();
        }
      } else {
        // If API fails, try creating sample data
        await createSampleData();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load store');
      // Try creating sample data as fallback
      try {
        await createSampleData();
      } catch (fallbackError) {
        console.error('Failed to create sample data:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const createSampleData = async () => {
    try {
      // Create inventory
      const inventoryResponse = await fetch('/api/storefront/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Power-Up Pack',
          description: 'A powerful item that enhances your gameplay',
          imageUrl: getValidImageUrl(0),
          maxQuantity: 999999, // Unlimited supply - always available
        }),
      });

      if (!inventoryResponse.ok) {
        const errorData = await inventoryResponse.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to create inventory: ${inventoryResponse.statusText}`);
      }

      const inventory = await inventoryResponse.json();
      setInventories([inventory]);

      // Get the price from the inventory or use default
      const itemPrice = '0.1'; // You can make this dynamic based on your needs

      // Create store item for USD payments (not using storefront SKU - USD not supported)
      await fetch('/api/store/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: inventory.id,
          name: inventory.name,
          description: inventory.description,
          imageUrl: inventory.imageUrl,
          price: {
            USD: itemPrice,
            USDC: itemPrice,
          },
          inventoryId: inventory.id,
        }),
      });

      // Create SKU with USDC price (Crypto) - USD not supported in storefront API
      const skuUSDCResponse = await fetch('/api/storefront/skus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inventory.name,
          price: {
            currencyId: 'USDC',
            naturalAmount: itemPrice,
          },
          inventory: {
            type: 'OffChainAsset',
            id: inventory.id,
          },
        }),
      });

      if (skuUSDCResponse.ok) {
        const sku = await skuUSDCResponse.json();
        setSKUs([sku]);
        
        // Reload SKUs from database to get cached data
        const skusListResponse = await fetch('/api/storefront/skus/list');
        if (skusListResponse.ok) {
          const skusListData = await skusListResponse.json();
          setSKUs(skusListData.skus || [sku]);
          
          // Also reload inventory details
          if (inventory.id) {
            try {
              const inventoryDetailsResponse = await fetch(`/api/storefront/inventory/${inventory.id}`);
              if (inventoryDetailsResponse.ok) {
                const inventoryDetails = await inventoryDetailsResponse.json();
                setInventories([inventoryDetails]);
              }
            } catch (error) {
              console.error('Error fetching inventory details:', error);
            }
          }
        }
      } else {
        throw new Error('Failed to create USDC SKU');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to create sample data');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading store...</div>
      </div>
    );
  }

  if (selectedItem) {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setSelectedItem(null)}
            className="mb-4 text-blue-600 hover:text-blue-800 flex items-center gap-2"
          >
            ← Back to Store
          </button>
          <HybridPurchaseFlow
            itemId={selectedItem.inventoryId}
            itemName={selectedItem.inventoryName}
            usdPrice={selectedItem.usdPrice}
            skuId={selectedItem.usdcSkuId}
            skuName={selectedItem.inventoryName}
            usdcPrice={selectedItem.usdcPrice}
            inventoryId={selectedItem.inventoryId}
            inventoryName={selectedItem.inventoryName}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Store</h1>
          <div className="flex gap-4">
            <a
              href="/dashboard"
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              My Dashboard
            </a>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(() => {
            // Group SKUs by inventory ID
            const skusByInventory = new Map<string, { inventory: Inventory | null; skus: SKU[] }>();
            
            skus.forEach((sku) => {
              const inventoryId = sku.inventoryId;
              const inventory = inventories.find((inv) => inv.id === inventoryId) || null;
              
              if (!skusByInventory.has(inventoryId)) {
                skusByInventory.set(inventoryId, { inventory, skus: [] });
              }
              skusByInventory.get(inventoryId)!.skus.push(sku);
            });

            // If no items to show, display a message
            if (skusByInventory.size === 0) {
              return (
                <div className="col-span-full text-center py-12">
                  <p className="text-gray-500 mb-4">No items available.</p>
                  <button
                    onClick={createSampleData}
                    className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    Create Sample Items
                  </button>
                </div>
              );
            }

            return Array.from(skusByInventory.values()).map(({ inventory, skus: itemSKUs }) => {
              const usdcSKU = itemSKUs.find(sku => sku.price.currencyId === 'USDC');
              // Use dynamic price from SKU, fallback to 0.1
              const price = usdcSKU?.price.naturalAmount || '0.1';
              
              // Use inventory data if available, otherwise use SKU data
              const itemName = inventory?.name || usdcSKU?.name || 'Item';
              const itemDescription = inventory?.description || 'Off-chain asset available for purchase';
              const itemImage = inventory?.imageUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=300&h=300&fit=crop';
              const stockQuantity = inventory?.currentQuantity ?? (inventory ? 0 : undefined); // undefined means we don't know
              const maxQuantity = inventory?.maxQuantity;
              const hasInventoryData = !!inventory;

              return (
                <div
                  key={inventory?.id || 'unknown'}
                  className="border rounded-lg p-6 hover:shadow-lg transition-shadow bg-white flex flex-col"
                >
                  {/* Item Image */}
                  {itemImage && (
                    <div className="w-full h-48 mb-4 overflow-hidden rounded-lg bg-gray-100">
                      <img
                        src={itemImage}
                        alt={itemName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  {/* Item Name */}
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">
                    {itemName}
                  </h3>
                  
                  {/* Item Description */}
                  {itemDescription && (
                    <p className="text-gray-600 mb-4 text-sm flex-grow line-clamp-3">
                      {itemDescription}
                    </p>
                  )}
                  
                  {/* Price and Payment Options */}
                  <div className="mt-auto">
                    <div className="mb-4">
                      <div className="text-2xl font-bold text-blue-600 mb-1">
                        ${price}
                      </div>
                      <div className="text-xs text-gray-500">
                        Available in USD and USDC
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <button
                        onClick={() => setSelectedItem({
                          inventoryId: inventory?.id || '',
                          inventoryName: itemName,
                          usdPrice: price,
                          usdcSkuId: usdcSKU?.gameshiftSkuId || usdcSKU?.id,
                          usdcPrice: price,
                        })}
                        className="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"
                      >
                        💳 Pay ${price} USD (Card)
                      </button>
                      {usdcSKU && (
                        <button
                          onClick={() => setSelectedItem({
                            inventoryId: inventory?.id || '',
                            inventoryName: itemName,
                            usdPrice: price,
                            usdcSkuId: usdcSKU.gameshiftSkuId || usdcSKU.id,
                            usdcPrice: price,
                          })}
                          className="w-full px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-semibold flex items-center justify-center gap-2"
                        >
                          ₿ Pay {price} USDC (Crypto)
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Stock Information */}
                  {hasInventoryData ? (
                    (() => {
                      // Check if item is unlimited (maxQuantity >= 999999)
                      const isUnlimited = maxQuantity && maxQuantity >= 999999;
                      
                      if (isUnlimited) {
                        return (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center justify-center text-sm">
                              <span className="text-green-600 font-semibold">
                                ✓ Unlimited Supply - Always Available
                              </span>
                            </div>
                          </div>
                        );
                      }
                      
                      return (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">Available:</span>
                            <span className={`font-semibold ${
                              (stockQuantity ?? 0) > 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {stockQuantity ?? 0} {stockQuantity === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                          {maxQuantity && (
                            <div className="flex justify-between items-center text-xs text-gray-400 mt-1">
                              <span>Total capacity:</span>
                              <span>{maxQuantity} items</span>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-center text-sm">
                        <span className="text-gray-500 italic">
                          Inventory details unavailable
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>

        {skus.length === 0 && !error && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No items available.</p>
            <button
              onClick={createSampleData}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Create Sample Items
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

