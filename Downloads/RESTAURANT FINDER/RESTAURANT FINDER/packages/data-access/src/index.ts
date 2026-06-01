import mongoose, { Model, Schema } from 'mongoose';

import { connectDB } from './db';

export * from './db';
export * from './local-data';

const priceRangeValues = ['budget', 'mid', 'premium'] as const;
const spiceLevelValues = ['none', 'mild', 'medium', 'hot', 'very_hot'] as const;

type RestaurantDocument = {
  name: string;
  area: string;
  cuisine: string;
  price_range: 'budget' | 'mid' | 'premium';
  faattsoo_rating: number;
  banner_image_url?: string;
  description?: string;
  created_at: Date;
};

type MenuDocument = {
  restaurant_id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  price: number;
  category: string;
  spice_level: 'none' | 'mild' | 'medium' | 'hot' | 'very_hot';
};

type ReviewDocument = {
  restaurant_id: mongoose.Types.ObjectId;
  body: string;
  verified: boolean;
  updated_at: Date;
};

type DailyStatsDocument = {
  restaurant_id: mongoose.Types.ObjectId;
  date: Date;
  customers: number;
  revenue: number;
  event_nearby: boolean;
  holiday: boolean;
  event_type?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None';
  day_of_week?: number;
};

type UserDocument = {
  email: string;
  password: string;
  role: 'admin' | 'restaurant';
  restaurant_id?: mongoose.Types.ObjectId;
  created_at: Date;
};

export const connectToDatabase = connectDB;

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
    event_type: {
      type: String,
      enum: ['Concert', 'Festival', 'Sports', 'Other', 'None'],
      default: 'None',
    },
    day_of_week: { type: Number, min: 0, max: 6 },
  },
  { collection: 'dailyStats' },
);

dailyStatsSchema.index({ restaurant_id: 1, date: 1 }, { unique: true });
dailyStatsSchema.index({ restaurant_id: 1, event_type: 1 });
dailyStatsSchema.index({ restaurant_id: 1, holiday: 1 });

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

export const RestaurantModel =
  (mongoose.models.Restaurant as Model<RestaurantDocument> | undefined) ??
  mongoose.model<RestaurantDocument>('Restaurant', restaurantSchema);
export const MenuModel =
  (mongoose.models.Menu as Model<MenuDocument> | undefined) ??
  mongoose.model<MenuDocument>('Menu', menuSchema);
export const ReviewModel =
  (mongoose.models.Review as Model<ReviewDocument> | undefined) ??
  mongoose.model<ReviewDocument>('Review', reviewSchema);
export const DailyStatsModel =
  (mongoose.models.DailyStats as Model<DailyStatsDocument> | undefined) ??
  mongoose.model<DailyStatsDocument>('DailyStats', dailyStatsSchema);
export const UserModel =
  (mongoose.models.User as Model<UserDocument> | undefined) ??
  mongoose.model<UserDocument>('User', userSchema);

export async function syncDatabaseIndexes() {
  await Promise.all([
    RestaurantModel.syncIndexes(),
    MenuModel.syncIndexes(),
    ReviewModel.syncIndexes(),
    DailyStatsModel.syncIndexes(),
    UserModel.syncIndexes(),
  ]);
}
