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
      event_type?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None';
      holiday?: boolean;
    };
    const { event_type, holiday } = body;

    const mostRecent = await DailyStatsModel.findOne({ restaurant_id: auth.restaurantId })
      .sort({ date: -1 })
      .lean();

    if (!mostRecent) {
      return NextResponse.json(
        { error: 'Not enough data to predict. Add more daily stats.' },
        { status: 422 },
      );
    }

    const sameWeekdayDate = new Date(mostRecent.date);
    sameWeekdayDate.setUTCDate(sameWeekdayDate.getUTCDate() - 7);
    sameWeekdayDate.setUTCHours(0, 0, 0, 0);

    const sameWeekdayLastWeek = await DailyStatsModel.findOne({
      restaurant_id: auth.restaurantId,
      date: sameWeekdayDate,
    }).lean();

    if (!sameWeekdayLastWeek) {
      return NextResponse.json(
        { error: 'Not enough data to predict. Add more daily stats.' },
        { status: 422 },
      );
    }

    // Calculate average for similar event types
    const eventTypeFilter = event_type && event_type !== 'None' ? event_type : undefined;
    const similarEvents = await DailyStatsModel.find({
      restaurant_id: auth.restaurantId,
      ...(eventTypeFilter ? { event_type: eventTypeFilter } : {}),
      holiday: holiday ?? false,
    })
      .sort({ date: -1 })
      .limit(10)
      .lean();

    const avgSimilarEvent =
      similarEvents.length > 0
        ? similarEvents.reduce((sum, e) => sum + e.customers, 0) / similarEvents.length
        : 0;

    const features = {
      previous_day_customers: mostRecent.customers,
      same_day_last_week: sameWeekdayLastWeek.customers,
      similar_event_avg: avgSimilarEvent,
      holiday: holiday ?? Boolean(mostRecent.holiday),
      event_nearby: Boolean(mostRecent.event_nearby),
      event_type: event_type || mostRecent.event_type || 'None',
      day_of_week: new Date().getDay() + 1, // Tomorrow's day of week
    };

    const fastApiUrl = process.env.FASTAPI_URL || 'http://127.0.0.1:8000';
    const mlResponse = await fetch(`${fastApiUrl}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features),
    });

    if (!mlResponse.ok) {
      const errorText = await mlResponse.text();
      console.error('ML Service Error:', errorText);
      return NextResponse.json(
        {
          error:
            mlResponse.status === 422
              ? 'Invalid features provided to ML service'
              : 'Prediction service temporarily unavailable',
        },
        { status: mlResponse.status === 422 ? 422 : 503 },
      );
    }

    const mlData = (await mlResponse.json()) as unknown as { prediction: number; status: string };
    const predictedCustomers = Math.round(mlData.prediction);

    return NextResponse.json({
      predicted_customers: predictedCustomers,
      tomorrow_customers: predictedCustomers,
      peak_time: predictedCustomers > 100 ? '12PM-3PM (Lunch Rush)' : '7PM-9PM (Evening Dinner)',
      features,
      confidence: calculateConfidence(features, similarEvents),
    });
  } catch (error) {
    console.error('Prediction API error:', error);
    return NextResponse.json(
      { error: 'Prediction service temporarily unavailable' },
      { status: 503 },
    );
  }
});

function calculateConfidence(features: Record<string, unknown>, similarEvents: unknown[]): number {
  const baseConfidence = 0.7;
  const dataPointBonus = Math.min((similarEvents as unknown[]).length * 0.05, 0.2);
  return Math.min(baseConfidence + dataPointBonus, 0.95);
}
