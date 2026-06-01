import { NextRequest, NextResponse } from 'next/server';

import {
  connectDB,
  getLocalRestaurantBundle,
  MenuModel,
  RestaurantModel,
  ReviewModel,
} from '@faattsoo/data-access';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    // We allow id to be either a valid ObjectId or a seed string like 'seed-nori-table'.
    // In our DB setup, seed IDs are strings or ObjectIds depending on how seed script was written.
    // If id is not a valid ObjectId, and the DB strictly uses ObjectIds, this might fail, 
    // but we will try to query by string ID if needed, or _id.
    
    const [restaurant, menu, review] = await Promise.all([
      RestaurantModel.findById(id).lean(),
      MenuModel.find({ restaurant_id: id }).lean(),
      ReviewModel.findOne({ restaurant_id: id }).lean(),
    ]);

    if (!restaurant) {
      const local = getLocalRestaurantBundle(id);
      if (local.restaurant) {
        return NextResponse.json({ success: true, data: local });
      }

      return NextResponse.json(
        { success: false, error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        restaurant,
        menu,
        review,
      },
    });
  } catch (error) {
    console.error('API ERROR:', error);
    const { id } = await params;
    const local = getLocalRestaurantBundle(id);
    if (local.restaurant) {
      return NextResponse.json({ success: true, data: local });
    }

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
