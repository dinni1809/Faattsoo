import { NextResponse } from 'next/server';
import { connectDB, localRestaurants, RestaurantModel } from '@faattsoo/data-access';

export async function GET() {
  try {
    await connectDB();

    const topRated = await RestaurantModel.find({})
      .sort({ faattsoo_rating: -1 })
      .limit(3)
      .lean();

    if (topRated.length === 0) {
      return NextResponse.json({ data: localRestaurants.slice(0, 3) });
    }

    return NextResponse.json({ data: topRated });
  } catch (error) {
    return NextResponse.json({ data: localRestaurants.slice(0, 3) });
  }
}
