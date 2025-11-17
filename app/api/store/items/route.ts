import { NextRequest, NextResponse } from 'next/server';
import { upsertStoreItem } from '@/lib/models/StoreItem';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemId, name, description, imageUrl, price, inventoryId } = body;

    if (!itemId || !name || !price) {
      return NextResponse.json(
        { error: 'itemId, name, and price are required' },
        { status: 400 }
      );
    }

    const storeItem = await upsertStoreItem({
      itemId,
      name,
      description,
      imageUrl,
      price: {
        USD: price.USD || price.usd || '0.1',
        USDC: price.USDC || price.usdc || '0.1',
      },
      inventoryId,
    });

    return NextResponse.json(storeItem);
  } catch (error: any) {
    console.error('Error creating store item:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create store item' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { getAllStoreItems } = await import('@/lib/models/StoreItem');
    const items = await getAllStoreItems();

    return NextResponse.json({
      items: items.map((item) => ({
        id: item._id?.toString(),
        itemId: item.itemId,
        name: item.name,
        description: item.description,
        imageUrl: item.imageUrl,
        price: item.price,
        inventoryId: item.inventoryId,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching store items:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch store items' },
      { status: 500 }
    );
  }
}

