import { NextResponse } from 'next/server';
import { getAllSKUs } from '@/lib/models/SKU';

/**
 * Get all available SKUs
 */
export async function GET() {
  try {
    const skus = await getAllSKUs();

    return NextResponse.json({
      skus: skus.map((sku) => ({
        id: sku._id?.toString(),
        gameshiftSkuId: sku.gameshiftSkuId,
        name: sku.name,
        price: sku.price,
        inventoryId: sku.inventoryId,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching SKUs:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch SKUs' },
      { status: 500 }
    );
  }
}

