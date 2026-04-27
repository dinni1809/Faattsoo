import { NextResponse } from 'next/server';
import { DailyStatsModel, connectToDatabase } from '@faattsoo/data-access';
import { withRestaurant } from '../../../lib/middleware';

export const POST = withRestaurant(async (request, context) => {
  await connectToDatabase();

  const auth = context.auth;
  if (!auth.restaurantId) {
    return NextResponse.json({ error: 'User does not belong to a restaurant' }, { status: 403 });
  }

  try {
    const body = (await request.json()) as unknown as {
      customers?: number;
      revenue?: number;
      event_nearby?: boolean;
      holiday?: boolean;
      event_type?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None';
    };
    const { customers, revenue, event_nearby, holiday, event_type } = body;

    if (typeof customers !== 'number' || customers < 0) {
      return NextResponse.json({ error: 'Customers must be a positive number' }, { status: 400 });
    }
    if (typeof revenue !== 'number' || revenue < 0) {
      return NextResponse.json({ error: 'Revenue must be a positive number' }, { status: 400 });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const existing = await DailyStatsModel.findOne({
      restaurant_id: auth.restaurantId,
      date: today,
    });

    if (existing) {
      return NextResponse.json({ error: 'Stats for today already recorded' }, { status: 409 });
    }

    const dayOfWeek = today.getUTCDay();

    const stat = await DailyStatsModel.create({
      restaurant_id: auth.restaurantId,
      date: today,
      customers,
      revenue,
      event_nearby: Boolean(event_nearby),
      holiday: Boolean(holiday),
      event_type: event_type || 'None',
      day_of_week: dayOfWeek,
    });

    return NextResponse.json({ data: stat }, { status: 201 });
  } catch (error) {
    console.error('Failed to create daily stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
});
