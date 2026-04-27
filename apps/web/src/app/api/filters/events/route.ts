import { NextResponse } from 'next/server';
import { DailyStatsModel, connectToDatabase } from '@faattsoo/data-access';
import { withRestaurant } from '../../../../lib/middleware';

export const GET = withRestaurant(async (_request, context) => {
  await connectToDatabase();

  const auth = context.auth;
  if (!auth.restaurantId) {
    return NextResponse.json({ error: 'User does not belong to a restaurant' }, { status: 403 });
  }

  try {
    const url = new URL(_request.url);
    const eventType = url.searchParams.get('event_type');
    const isHoliday = url.searchParams.get('holiday') === 'true';
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '30'), 100);

    const query: Record<string, unknown> = { restaurant_id: auth.restaurantId };

    if (eventType && eventType !== 'All') {
      query.event_type = eventType;
    }

    if (isHoliday) {
      query.holiday = true;
    }

    const events = await DailyStatsModel.find(query).sort({ date: -1 }).limit(limit).lean();

    // Calculate event statistics
    const stats = {
      total_days: events.length,
      avg_customers:
        events.length > 0
          ? Math.round(events.reduce((sum, e) => sum + e.customers, 0) / events.length)
          : 0,
      avg_revenue:
        events.length > 0
          ? Math.round(events.reduce((sum, e) => sum + e.revenue, 0) / events.length)
          : 0,
      max_customers: events.length > 0 ? Math.max(...events.map((e) => e.customers)) : 0,
      min_customers: events.length > 0 ? Math.min(...events.map((e) => e.customers)) : 0,
    };

    return NextResponse.json({
      data: events,
      stats,
    });
  } catch (error) {
    console.error('Event filter error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
});
