import { NextResponse } from 'next/server';

import {
  DailyStatsModel,
  MenuModel,
  RestaurantModel,
  ReviewModel,
  connectDB,
} from '@faattsoo/data-access';

import {
  objectIdSchema,
  parseJson,
  restaurantUpdateSchema,
  validationError,
} from '../../../../../lib/admin-validation';
import { withAdmin } from '../../../../../lib/middleware';

type RestaurantParams = {
  id: string;
};

export const PUT = withAdmin<RestaurantParams>(async (request, context) => {
  const params = await context.params;
  const id = params?.id;
  const parsedId = objectIdSchema.safeParse(id);

  if (!parsedId.success) {
    return NextResponse.json(validationError(parsedId.error), { status: 400 });
  }

  const body = await parseJson(request);
  const parsedBody = restaurantUpdateSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json(validationError(parsedBody.error), { status: 400 });
  }

  await connectDB();
  const restaurant = await RestaurantModel.findByIdAndUpdate(parsedId.data, parsedBody.data, {
    new: true,
    runValidators: true,
  });

  if (!restaurant) {
    return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });
  }

  return NextResponse.json({ data: restaurant });
});

export const DELETE = withAdmin<RestaurantParams>(async (_request, context) => {
  const params = await context.params;
  const id = params?.id;
  const parsedId = objectIdSchema.safeParse(id);

  if (!parsedId.success) {
    return NextResponse.json(validationError(parsedId.error), { status: 400 });
  }

  await connectDB();

  try {
    const restaurant = await RestaurantModel.findById(parsedId.data);

    if (!restaurant) {
      return NextResponse.json({ error: 'Restaurant not found' }, { status: 404 });
    }

    const [menu, reviews, dailyStats] = await Promise.all([
      MenuModel.deleteMany({ restaurant_id: parsedId.data }),
      ReviewModel.deleteMany({ restaurant_id: parsedId.data }),
      DailyStatsModel.deleteMany({ restaurant_id: parsedId.data }),
    ]);

    await RestaurantModel.findByIdAndDelete(parsedId.data);

    return NextResponse.json({
      message: 'Restaurant and associated data deleted',
      deleted: {
        restaurant: 1,
        menu_items: menu.deletedCount,
        reviews: reviews.deletedCount,
        daily_stats: dailyStats.deletedCount,
      },
    });
  } catch (error) {
    console.error('Cascade delete failed:', error);
    return NextResponse.json({ error: 'Cascade delete failed' }, { status: 500 });
  }
});
