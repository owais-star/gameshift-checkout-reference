import { NextRequest, NextResponse } from 'next/server';
import { createSKU } from '@/lib/services/storefront.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, price, inventory } = body;

    if (!name || !price || !inventory) {
      return NextResponse.json(
        { error: 'name, price, and inventory are required' },
        { status: 400 }
      );
    }

    if (!price.currencyId || !price.naturalAmount) {
      return NextResponse.json(
        { error: 'price must have currencyId and naturalAmount' },
        { status: 400 }
      );
    }

    if (inventory.type !== 'OffChainAsset' || !inventory.id) {
      return NextResponse.json(
        { error: 'inventory must have type "OffChainAsset" and an id' },
        { status: 400 }
      );
    }

    const sku = await createSKU({
      name,
      price: {
        currencyId: price.currencyId,
        naturalAmount: price.naturalAmount,
      },
      inventory: {
        type: 'OffChainAsset',
        id: inventory.id,
      },
    });

    // Store SKU in database for caching
    try {
      const { storeSKU } = await import('@/lib/models/SKU');
      await storeSKU({
        gameshiftSkuId: sku.id,
        name: sku.name,
        price: sku.price,
        inventoryId: inventory.id,
      });
    } catch (error) {
      console.warn('Failed to cache SKU:', error);
    }

    return NextResponse.json(sku);
  } catch (error: any) {
    console.error('Error creating SKU:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to create SKU',
      },
      { status: error.statusCode || 500 }
    );
  }
}

