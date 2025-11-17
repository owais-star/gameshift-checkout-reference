import { NextRequest, NextResponse } from 'next/server';
import { getInventoryStatus } from '@/lib/services/storefront.service';

/**
 * Get inventory details by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const inventoryId = params.id;

    if (!inventoryId) {
      return NextResponse.json(
        { error: 'Inventory ID is required' },
        { status: 400 }
      );
    }

    // Try with storefront client API key if available
    const storefrontClientApiKey = process.env.GAMESHIFT_STOREFRONT_CLIENT_API_KEY;
    const inventory = await getInventoryStatus(inventoryId, storefrontClientApiKey);

    return NextResponse.json(inventory);
  } catch (error: any) {
    // If 404, don't log as error - it's expected for deleted inventories
    if (error.statusCode === 404) {
      // Return 404 but don't log as error (it's expected for cleanup)
      return NextResponse.json(
        { 
          error: error.message || 'Inventory not found',
          inventoryId: params.id,
          hint: 'The inventory may have been deleted or the ID is incorrect.'
        },
        { status: 404 }
      );
    }
    
    // Only log non-404 errors
    console.error('Error fetching inventory:', error);

    return NextResponse.json(
      { error: error.message || 'Failed to fetch inventory' },
      { status: error.statusCode || 500 }
    );
  }
}

