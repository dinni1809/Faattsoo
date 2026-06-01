import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

import {
  DailyStatsModel,
  MenuModel,
  RestaurantModel,
  ReviewModel,
  UserModel,
  connectDB,
} from '@faattsoo/data-access';

import { AUTH_COOKIE, signToken } from '../../../../lib/jwt';

const demoUsers = {
  'admin@faattsoo.test': { password: 'admin123', role: 'admin' as const },
  'naru@faattsoo.test': { password: 'operator123', role: 'restaurant' as const },
};

async function ensureDemoRestaurant() {
  let restaurantId = (await RestaurantModel.findOne({ name: 'Naru' }).select('_id').lean())?._id;

  if (!restaurantId) {
    const createdRestaurant = await RestaurantModel.create({
      name: 'Naru',
      area: 'Bandra West',
      cuisine: 'Japanese',
      price_range: 'premium',
      faattsoo_rating: 9.2,
      banner_image_url:
        'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=80',
      description:
        'An eight-seat omakase counter where every piece is shaped from fish flown in twice a week. Quiet, exacting, and unfussy.',
    });
    restaurantId = createdRestaurant._id;
  }

  const [menuCount, reviewCount, statsCount] = await Promise.all([
    MenuModel.countDocuments({ restaurant_id: restaurantId }),
    ReviewModel.countDocuments({ restaurant_id: restaurantId }),
    DailyStatsModel.countDocuments({ restaurant_id: restaurantId }),
  ]);

  if (menuCount === 0) {
    await MenuModel.insertMany([
      {
        restaurant_id: restaurantId,
        name: 'Salmon Nigiri',
        description: 'Warm rice, brushed soy, fresh wasabi',
        price: 780,
        category: 'Omakase',
        spice_level: 'none',
      },
      {
        restaurant_id: restaurantId,
        name: 'Toro Hand Roll',
        description: 'Bluefin tuna, crisp nori, scallion',
        price: 950,
        category: 'Omakase',
        spice_level: 'mild',
      },
    ]);
  }

  if (reviewCount === 0) {
    await ReviewModel.create({
      restaurant_id: restaurantId,
      body:
        'Naru is meticulous without becoming precious: the rice lands warm, the fish is cut with restraint, and the room stays quiet enough for the craft to do the talking. It is a splurge, but one that feels honest.',
      verified: true,
    });
  }

  if (statsCount < 8) {
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 7);
    const customers = [74, 67, 59, 68, 81, 88, 92, 96];

    await Promise.all(
      customers.map((customerCount, index) => {
        const date = new Date(startDate);
        date.setUTCDate(startDate.getUTCDate() + index);
        return DailyStatsModel.updateOne(
          { restaurant_id: restaurantId, date },
          {
            $setOnInsert: {
              restaurant_id: restaurantId,
              date,
              customers: customerCount,
              revenue: customerCount * 850,
              event_nearby: index === 4,
              holiday: index === 6,
            },
          },
          { upsert: true },
        );
      }),
    );
  }

  return { _id: restaurantId };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;

  if (!body || typeof body.email !== 'string' || typeof body.password !== 'string') {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  const email = body.email.toLowerCase().trim();
  const demoUser = demoUsers[email as keyof typeof demoUsers];

  await connectDB();

  let user = await UserModel.findOne({ email });

  if (demoUser && body.password === demoUser.password) {
    const demoRestaurant = demoUser.role === 'restaurant' ? await ensureDemoRestaurant() : null;

    if (!user) {
      user = await UserModel.create({
        email,
        password: await bcrypt.hash(demoUser.password, 12),
        role: demoUser.role,
        restaurant_id: demoRestaurant?._id,
      });
    } else if (demoRestaurant && !user.restaurant_id) {
      user.restaurant_id = demoRestaurant._id;
      await user.save();
    }
  }

  const passwordMatches =
    user && typeof user.password === 'string'
      ? await bcrypt.compare(body.password, user.password)
      : false;

  if (!user || !passwordMatches) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = await signToken({
    userId: user._id.toString(),
    role: user.role,
    restaurantId: user.restaurant_id?.toString(),
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });

  return NextResponse.json({ role: user.role });
}
