import { NextResponse } from 'next/server';
import { DailyStatsModel, connectToDatabase } from '@faattsoo/data-access';
import { withRestaurant } from '../../../../lib/middleware';

export const GET = withRestaurant<{ restaurantId: string }>(async (request, context) => {
  await connectToDatabase();

  const auth = context.auth;
  const params = await context.params;
  const restaurantId = params?.restaurantId;

  if (!auth.restaurantId || auth.restaurantId !== restaurantId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const url = new URL(request.url);
    const limitParam = url.searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam, 10) : 7;

    const stats = await DailyStatsModel.find({ restaurant_id: restaurantId })
      .sort({ date: -1 })
      .limit(limit)
      .lean();

    // Return the last N days sorted by date ascending
    stats.reverse();

    return NextResponse.json({ data: stats });
  } catch (error) {
    console.error('Failed to fetch daily stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
});
