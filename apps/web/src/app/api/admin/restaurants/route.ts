import { NextResponse } from 'next/server';

import { RestaurantModel, connectDB } from '@faattsoo/data-access';

import {
  parseJson,
  restaurantCreateSchema,
  validationError,
} from '../../../../lib/admin-validation';
import { withAdmin } from '../../../../lib/middleware';

export const POST = withAdmin(async (request) => {
  const body = await parseJson(request);
  const parsed = restaurantCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(validationError(parsed.error), { status: 400 });
  }

  await connectDB();
  const restaurant = await RestaurantModel.create(parsed.data);

  return NextResponse.json({ data: restaurant }, { status: 201 });
});
