import { NextRequest, NextResponse } from 'next/server';
import { createOffChainInventory } from '@/lib/services/storefront.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, imageUrl, maxQuantity } = body;

    if (!name || !imageUrl || !maxQuantity) {
      return NextResponse.json(
        { error: 'name, imageUrl, and maxQuantity are required' },
        { status: 400 }
      );
    }

    const storefrontClientApiKey = process.env.GAMESHIFT_STOREFRONT_CLIENT_API_KEY;
    if (!storefrontClientApiKey) {
      return NextResponse.json(
        { error: 'GAMESHIFT_STOREFRONT_CLIENT_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const inventory = await createOffChainInventory(
      {
        name,
        description,
        imageUrl,
        maxQuantity: parseInt(maxQuantity, 10),
      },
      storefrontClientApiKey
    );

    return NextResponse.json(inventory);
  } catch (error: any) {
    console.error('Error creating inventory:', error);
    
    // Extract more detailed error message from Gameshift API
    let errorMessage = error.message || 'Failed to create inventory';
    if (error.statusCode === 400 && error.message) {
      errorMessage = error.message;
    }
    
    return NextResponse.json(
      {
        error: errorMessage,
        details: error.response?.data || error.data,
      },
      { status: error.statusCode || 500 }
    );
  }
}

