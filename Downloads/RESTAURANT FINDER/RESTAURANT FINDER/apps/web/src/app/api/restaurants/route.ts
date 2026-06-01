import { NextRequest, NextResponse } from 'next/server';

import { connectDB, MenuModel, RestaurantModel, queryLocalRestaurants } from '@faattsoo/data-access';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const area = searchParams.get('area');
    const cuisine = searchParams.get('cuisine');
    const price_range = searchParams.get('price_range') ?? searchParams.get('price');
    const min_rating = searchParams.get('min_rating');
    const spice_level = searchParams.get('spice_level') ?? searchParams.get('spice');
    const item_name = searchParams.get('item_name');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '12', 10);

    const query: Record<string, unknown> = {};

    // Basic filters
    if (area) query.area = { $regex: area, $options: 'i' };
    if (cuisine) query.cuisine = { $regex: cuisine, $options: 'i' };
    if (min_rating) query.faattsoo_rating = { $gte: parseFloat(min_rating) };

    // Cross-collection queries (price_range, spice_level and item_name)
    if (price_range || spice_level || item_name) {
      let rIdsForPrice: string[] | null = null;
      let rIdsForMenu: string[] | null = null;

      if (price_range) {
        let minPrice = 0, maxPrice = Infinity;
        if (price_range === '0-200') { maxPrice = 200; }
        else if (price_range === '200-400') { minPrice = 200; maxPrice = 400; }
        else if (price_range === '400-600') { minPrice = 400; maxPrice = 600; }
        else if (price_range === '600-800') { minPrice = 600; maxPrice = 800; }
        else if (price_range === '800+') { minPrice = 800; }
        else if (price_range.includes('-')) {
          const parts = price_range.split('-');
          minPrice = parseInt(parts[0] ?? '0', 10);
          maxPrice = parseInt(parts[1] ?? `${Infinity}`, 10);
        }

        const agg = await MenuModel.aggregate([
          { $group: { _id: '$restaurant_id', avgPrice: { $avg: '$price' } } },
          { $match: { avgPrice: { $gte: minPrice, $lte: maxPrice } } }
        ]);
        rIdsForPrice = agg.map((a) => a._id.toString());
      }

      if (spice_level || item_name) {
        const menuQuery: Record<string, unknown> = {};
        if (spice_level) menuQuery.spice_level = spice_level;
        if (item_name) menuQuery.name = item_name; // Exact match for dropdown

        const menuItems = await MenuModel.find(menuQuery).distinct('restaurant_id');
        rIdsForMenu = menuItems.map((id) => id.toString());
      }

      // Intersection of results
      let finalIds: string[] | null = null;
      if (rIdsForPrice !== null && rIdsForMenu !== null) {
        finalIds = rIdsForPrice.filter(id => rIdsForMenu!.includes(id));
      } else {
        finalIds = rIdsForPrice !== null ? rIdsForPrice : rIdsForMenu;
      }

      if (finalIds && finalIds.length === 0) {
        // No restaurants match the cross-collection filters
        return NextResponse.json({ data: [], total: 0, page, limit, totalPages: 0 });
      }

      if (finalIds) {
        query._id = { $in: finalIds };
      }
    }

    // Get total count
    const total = await RestaurantModel.countDocuments(query);

    // Get paginated data
    const data = await RestaurantModel.find(query)
      .sort({ faattsoo_rating: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    if (total === 0) {
      return NextResponse.json(queryLocalRestaurants(searchParams));
    }

    return NextResponse.json({
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error('API ERROR:', error);

    const { searchParams } = new URL(request.url);
    return NextResponse.json(queryLocalRestaurants(searchParams));
  }
}
