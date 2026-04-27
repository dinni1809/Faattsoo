import { NextResponse } from 'next/server';

import { RestaurantModel, ReviewModel, connectDB } from '@faattsoo/data-access';

import { parseJson, reviewUpsertSchema, validationError } from '../../../lib/admin-validation';
import { withAdmin } from '../../../lib/middleware';

export const GET = withAdmin(async (request) => {
  await connectDB();

  const { searchParams } = new URL(request.url);
  const restaurantId = searchParams.get('restaurant_id');
  const data = restaurantId
    ? await ReviewModel.findOne({ restaurant_id: restaurantId }).lean()
    : await ReviewModel.find().sort({ updated_at: -1 }).lean();

  return NextResponse.json({ data });
});

export const POST = withAdmin(async (request) => {
  const parsed = reviewUpsertSchema.safeParse(await parseJson(request));

  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }

  await connectDB();

  const restaurantExists = await RestaurantModel.exists({ _id: parsed.data.restaurant_id });

  if (!restaurantExists) {
    return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });
  }

  const review = await ReviewModel.findOneAndUpdate(
    { restaurant_id: parsed.data.restaurant_id },
    {
      body: parsed.data.body,
      verified: true,
      updated_at: new Date(),
    },
    {
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
      upsert: true,
    },
  );

  return NextResponse.json({ data: review });
});
