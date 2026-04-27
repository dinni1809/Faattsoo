import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import bcrypt from 'bcryptjs';
import mongoose, { Schema } from 'mongoose';

const restaurantIds = {
  naru: new mongoose.Types.ObjectId('660000000000000000000001'),
  foglia: new mongoose.Types.ObjectId('660000000000000000000002'),
  saffron: new mongoose.Types.ObjectId('660000000000000000000003'),
  kfc: new mongoose.Types.ObjectId('660000000000000000000004'),
};

const restaurants = [
  {
    key: 'naru',
    name: 'Naru',
    area: 'Bandra West',
    cuisine: 'Japanese',
    price_range: 'premium',
    faattsoo_rating: 9.2,
    banner_image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=80',
    description: 'An eight-seat omakase counter where every piece is shaped from fish flown in twice a week. Quiet, exacting, and unfussy.',
  },
  {
    key: 'foglia',
    name: 'Foglia',
    area: 'Lower Parel',
    cuisine: 'Italian',
    price_range: 'premium',
    faattsoo_rating: 8.9,
    banner_image_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80',
    description: 'A pasta laboratory with a wood oven on one side and a counter rolling cappellacci on the other. No fusion, no shortcuts.',
  },
  {
    key: 'saffron',
    name: 'Saffron & Smoke',
    area: 'Khan Market',
    cuisine: 'North Indian',
    price_range: 'mid',
    faattsoo_rating: 8.6,
    banner_image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1400&q=80',
    description: 'A modern dum and tandoor kitchen that takes the time to do slow-cooking the old way. Charcoal, copper, and patience.',
  },
  {
    key: 'kfc',
    name: 'KFC',
    area: 'RT Nagar',
    cuisine: 'Western',
    price_range: 'budget',
    faattsoo_rating: 7.0,
    banner_image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1400&q=80',
    description: 'Fast, familiar fried chicken with reliable crunch and a strong late-evening crowd.',
  },
] as const;

const menuItems = [
  { restaurant_id: restaurantIds.naru, name: 'Salmon Nigiri', description: 'Warm rice, brushed soy, fresh wasabi', price: 780, category: 'Omakase', spice_level: 'none' },
  { restaurant_id: restaurantIds.naru, name: 'Toro Hand Roll', description: 'Bluefin tuna, crisp nori, scallion', price: 950, category: 'Omakase', spice_level: 'mild' },
  { restaurant_id: restaurantIds.foglia, name: 'Burrata Pugliese', description: 'Imported burrata, tomato confit, basil oil', price: 850, category: 'Antipasti', spice_level: 'none' },
  { restaurant_id: restaurantIds.foglia, name: 'Vitello Tonnato', description: 'Cold veal, tuna emulsion, capers', price: 920, category: 'Antipasti', spice_level: 'none' },
  { restaurant_id: restaurantIds.foglia, name: 'Tiramisu', description: 'Mascarpone, espresso, savoiardi', price: 480, category: 'Dessert', spice_level: 'none' },
  { restaurant_id: restaurantIds.saffron, name: 'Paneer Lababdar', description: 'Smoked tomato gravy, kasuri methi', price: 520, category: 'Mains', spice_level: 'medium' },
  { restaurant_id: restaurantIds.saffron, name: 'Dum Biryani', description: 'Sealed handi, saffron, raita', price: 690, category: 'Mains', spice_level: 'hot' },
  { restaurant_id: restaurantIds.kfc, name: 'Hot Wings', description: 'Crisp fried wings with chili dust', price: 260, category: 'Chicken', spice_level: 'hot' },
] as const;

const priceRangeValues = ['budget', 'mid', 'premium'] as const;
const spiceLevelValues = ['none', 'mild', 'medium', 'hot', 'very_hot'] as const;

const restaurantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true, index: true },
    cuisine: { type: String, required: true, trim: true, index: true },
    price_range: { type: String, enum: priceRangeValues, required: true },
    faattsoo_rating: { type: Number, min: 1, max: 10, required: true, index: true },
    banner_image_url: { type: String },
    description: { type: String },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'restaurants' },
);

restaurantSchema.index({ area: 1, cuisine: 1, faattsoo_rating: -1 });

const menuSchema = new Schema(
  {
    restaurant_id: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    spice_level: { type: String, enum: spiceLevelValues, required: true, index: true },
  },
  { collection: 'menu' },
);

menuSchema.index({ restaurant_id: 1, spice_level: 1 });

const reviewSchema = new Schema(
  {
    restaurant_id: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, unique: true },
    body: { type: String, required: true, minlength: 100 },
    verified: { type: Boolean, required: true, default: true },
    updated_at: { type: Date, default: Date.now },
  },
  { collection: 'reviews' },
);

const dailyStatsSchema = new Schema(
  {
    restaurant_id: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
    date: { type: Date, required: true, index: true },
    customers: { type: Number, required: true, min: 0 },
    revenue: { type: Number, required: true, min: 0 },
    event_nearby: { type: Boolean, required: true, default: false },
    holiday: { type: Boolean, required: true, default: false },
  },
  { collection: 'dailyStats' },
);

dailyStatsSchema.index({ restaurant_id: 1, date: 1 }, { unique: true });

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'restaurant'], required: true },
    restaurant_id: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'users' },
);

const RestaurantModel = mongoose.model('Restaurant', restaurantSchema);
const MenuModel = mongoose.model('Menu', menuSchema);
const ReviewModel = mongoose.model('Review', reviewSchema);
const DailyStatsModel = mongoose.model('DailyStats', dailyStatsSchema);
const UserModel = mongoose.model('User', userSchema);

const reviews = [
  {
    restaurant_id: restaurantIds.naru,
    body: 'Naru is meticulous without becoming precious: the rice lands warm, the fish is cut with restraint, and the room stays quiet enough for the craft to do the talking. It is a splurge, but one that feels honest.',
    verified: true,
  },
  {
    restaurant_id: restaurantIds.foglia,
    body: 'Foglia is one of the only kitchens in the city making fresh pasta from scratch every morning, and you can taste the difference in the cacio e pepe — the texture of the pici has a small toothy resistance that the dried stuff cannot fake. The pizzas are Neapolitan-correct without being purist about it. Service is friendly without being chatty, which is the right register. The wine list leans Italian and is fairly priced. We would come back tomorrow.',
    verified: true,
  },
  {
    restaurant_id: restaurantIds.saffron,
    body: 'Saffron & Smoke understands patience. Gravies are rounded rather than loud, breads arrive with char and chew, and the kitchen does not flatten North Indian cooking into generic richness. Order the dum dishes.',
    verified: true,
  },
  {
    restaurant_id: restaurantIds.kfc,
    body: 'KFC RT Nagar is not trying to be a critic-table destination, but it earns its place for consistency, speed, and a dependable crunch. For a budget stop after work, it does exactly what it promises.',
    verified: true,
  },
] as const;

function loadEnvFile() {
  const envPath = resolve(process.cwd(), 'apps/web/.env.local');
  if (!existsSync(envPath)) return;

  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) {
      process.env[match[1]] ??= match[2];
    }
  }
}

function buildDailyStats() {
  const baseDate = new Date('2026-04-20T00:00:00.000Z');
  const customerSeries = [74, 67, 59, 68, 81, 88, 92, 96];

  return Object.values(restaurantIds).flatMap((restaurantId, restaurantIndex) =>
    customerSeries.map((customers, dayIndex) => {
      const date = new Date(baseDate);
      date.setUTCDate(baseDate.getUTCDate() + dayIndex);

      return {
        restaurant_id: restaurantId,
        date,
        customers: customers + restaurantIndex * 12,
        revenue: (customers + restaurantIndex * 12) * (450 + restaurantIndex * 150),
        event_nearby: dayIndex === 4,
        holiday: dayIndex === 6,
      };
    }),
  );
}

async function seed() {
  loadEnvFile();
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'faattsoo', bufferCommands: false });
  await Promise.all([RestaurantModel.syncIndexes(), MenuModel.syncIndexes(), ReviewModel.syncIndexes(), DailyStatsModel.syncIndexes(), UserModel.syncIndexes()]);

  const ids = Object.values(restaurantIds);
  await Promise.all([
    MenuModel.deleteMany({ restaurant_id: { $in: ids } }),
    ReviewModel.deleteMany({ restaurant_id: { $in: ids } }),
    DailyStatsModel.deleteMany({ restaurant_id: { $in: ids } }),
    UserModel.deleteMany({ email: { $in: ['admin@faattsoo.test', 'naru@faattsoo.test', 'admin@faattsoo.local', 'nori@faattsoo.local'] } }),
  ]);
  await RestaurantModel.deleteMany({ _id: { $in: ids } });

  await RestaurantModel.insertMany(restaurants.map(({ key, ...restaurant }) => ({ _id: restaurantIds[key], ...restaurant })));
  await MenuModel.insertMany(menuItems);
  await ReviewModel.insertMany(reviews);
  await DailyStatsModel.insertMany(buildDailyStats());

  const adminPassword = await bcrypt.hash('admin123', 12);
  const operatorPassword = await bcrypt.hash('operator123', 12);
  await UserModel.create({ email: 'admin@faattsoo.test', password: adminPassword, role: 'admin' });
  await UserModel.create({ email: 'naru@faattsoo.test', password: operatorPassword, role: 'restaurant', restaurant_id: restaurantIds.naru });

  console.log('Seed complete: 1 admin, 1 operator, 4 restaurants, 8 menu items, 4 reviews, 32 daily stats.');
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
