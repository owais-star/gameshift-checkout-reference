import { NextRequest, NextResponse } from 'next/server';
import { deleteSKUsByInventoryId } from '@/lib/models/SKU';

/**
 * Clean up SKUs with invalid inventory IDs
 * DELETE /api/storefront/skus/cleanup?inventoryId=xxx
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const inventoryId = searchParams.get('inventoryId');

    if (!inventoryId) {
      return NextResponse.json(
        { error: 'inventoryId query parameter is required' },
        { status: 400 }
      );
    }

    const deletedCount = await deleteSKUsByInventoryId(inventoryId);

    return NextResponse.json({
      message: `Deleted ${deletedCount} SKU(s) with invalid inventory ID`,
      deletedCount,
    });
  } catch (error: any) {
    console.error('Error cleaning up SKUs:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to clean up SKUs' },
      { status: 500 }
    );
  }
}

