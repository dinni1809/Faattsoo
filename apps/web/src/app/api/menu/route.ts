import { NextResponse } from 'next/server';

import { MenuModel, RestaurantModel, connectDB } from '@faattsoo/data-access';

import { menuItemSchema, parseJson, validationError } from '../../../lib/admin-validation';
import { withAdmin } from '../../../lib/middleware';

const menuCreateSchema = menuItemSchema.or(menuItemSchema.array().min(1));

function normalizeMenuPayload(body: unknown) {
  if (body && typeof body === 'object' && 'items' in body) {
    return body.items;
  }

  return body;
}

export const GET = withAdmin(async (request) => {
  await connectDB();

  const { searchParams } = new URL(request.url);
  const restaurantId = searchParams.get('restaurant_id');
  const query = restaurantId ? { restaurant_id: restaurantId } : {};
  const data = await MenuModel.find(query).sort({ category: 1, name: 1 }).lean();

  return NextResponse.json({ data });
});

export const POST = withAdmin(async (request) => {
  const body = normalizeMenuPayload(await parseJson(request));
  const parsed = menuCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }

  const items = Array.isArray(parsed.data) ? parsed.data : [parsed.data];

  await connectDB();

  const restaurantIds = [...new Set(items.map((item) => item.restaurant_id))];
  const existingRestaurants = await RestaurantModel.countDocuments({
    _id: { $in: restaurantIds },
  });

  if (existingRestaurants !== restaurantIds.length) {
    return NextResponse.json({ error: 'One or more restaurants do not exist' }, { status: 400 });
  }

  const created = await MenuModel.insertMany(items);

  return NextResponse.json({ data: created }, { status: 201 });
});
