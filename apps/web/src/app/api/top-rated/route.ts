import { NextResponse } from 'next/server';
import { connectDB, RestaurantModel } from '@faattsoo/data-access';

export async function GET() {
  try {
    await connectDB();

    const topRated = await RestaurantModel.find({})
      .sort({ faattsoo_rating: -1 })
      .limit(3)
      .lean();

    return NextResponse.json({ data: topRated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
