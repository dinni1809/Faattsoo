export const priceRanges = ['budget', 'mid', 'premium'] as const;
export const spiceLevels = ['none', 'mild', 'medium', 'hot', 'very_hot'] as const;
export const userRoles = ['admin', 'restaurant'] as const;
export type PriceRange = (typeof priceRanges)[number];
export type SpiceLevel = (typeof spiceLevels)[number];
export type UserRole = (typeof userRoles)[number];

export interface Restaurant {
  id: string;
  name: string;
  area: string;
  cuisine: string;
  priceRange: PriceRange;
  faattsooRating: number;
  bannerImageUrl?: string;
  description?: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  spiceLevel: SpiceLevel;
}

export interface VerifiedReview {
  id: string;
  restaurantId: string;
  body: string;
  verified: true;
  updatedAt: string;
}

export interface DailyStats {
  id: string;
  restaurantId: string;
  date: string;
  customers: number;
  revenue: number;
  eventNearby: boolean;
  holiday: boolean;
}

export const featuredRestaurants: Restaurant[] = [
  {
    id: 'seed-nori-table',
    name: 'Nori Table',
    area: 'Indiranagar',
    cuisine: 'Japanese',
    priceRange: 'premium',
    faattsooRating: 9.1,
    bannerImageUrl: '/restaurant-placeholder.svg',
  },
  {
    id: 'seed-masala-room',
    name: 'Masala Room',
    area: 'Koramangala',
    cuisine: 'Indian',
    priceRange: 'mid',
    faattsooRating: 8.7,
    bannerImageUrl: '/restaurant-placeholder.svg',
  },
  {
    id: 'seed-casa-forno',
    name: 'Casa Forno',
    area: 'Whitefield',
    cuisine: 'Italian',
    priceRange: 'mid',
    faattsooRating: 8.4,
    bannerImageUrl: '/restaurant-placeholder.svg',
  },
];
