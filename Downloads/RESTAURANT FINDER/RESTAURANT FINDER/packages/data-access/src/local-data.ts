export type LocalRestaurant = {
  _id: string;
  name: string;
  area: string;
  cuisine: string;
  price_range: 'budget' | 'mid' | 'premium';
  faattsoo_rating: number;
  banner_image_url: string;
  description: string;
  created_at: string;
};

export type LocalMenuItem = {
  _id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  spice_level: 'none' | 'mild' | 'medium' | 'hot' | 'very_hot';
};

export type LocalReview = {
  _id: string;
  restaurant_id: string;
  body: string;
  verified: true;
  updated_at: string;
};

export const localRestaurants: LocalRestaurant[] = [
  {
    _id: '660000000000000000000001',
    name: 'Naru',
    area: 'Bandra West',
    cuisine: 'Japanese',
    price_range: 'premium',
    faattsoo_rating: 9.2,
    banner_image_url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1400&q=80',
    description: 'An eight-seat omakase counter where every piece is shaped from fish flown in twice a week. Quiet, exacting, and unfussy.',
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: '660000000000000000000002',
    name: 'Foglia',
    area: 'Lower Parel',
    cuisine: 'Italian',
    price_range: 'premium',
    faattsoo_rating: 8.9,
    banner_image_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=80',
    description: 'A pasta laboratory with a wood oven on one side and a counter rolling cappellacci on the other. No fusion, no shortcuts.',
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: '660000000000000000000003',
    name: 'Saffron & Smoke',
    area: 'Khan Market',
    cuisine: 'North Indian',
    price_range: 'mid',
    faattsoo_rating: 8.6,
    banner_image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1400&q=80',
    description: 'A modern dum and tandoor kitchen that takes the time to do slow-cooking the old way. Charcoal, copper, and patience.',
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: '660000000000000000000004',
    name: 'KFC',
    area: 'RT Nagar',
    cuisine: 'Western',
    price_range: 'budget',
    faattsoo_rating: 7.0,
    banner_image_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=1400&q=80',
    description: 'Fast, familiar fried chicken with reliable crunch and a strong late-evening crowd.',
    created_at: '2026-01-01T00:00:00.000Z',
  },
];

export const localMenuItems: LocalMenuItem[] = [
  { _id: 'menu-001', restaurant_id: '660000000000000000000001', name: 'Salmon Nigiri', description: 'Warm rice, brushed soy, fresh wasabi', price: 780, category: 'Omakase', spice_level: 'none' },
  { _id: 'menu-002', restaurant_id: '660000000000000000000001', name: 'Toro Hand Roll', description: 'Bluefin tuna, crisp nori, scallion', price: 950, category: 'Omakase', spice_level: 'mild' },
  { _id: 'menu-003', restaurant_id: '660000000000000000000002', name: 'Burrata Pugliese', description: 'Imported burrata, tomato confit, basil oil', price: 850, category: 'Antipasti', spice_level: 'none' },
  { _id: 'menu-004', restaurant_id: '660000000000000000000002', name: 'Vitello Tonnato', description: 'Cold veal, tuna emulsion, capers', price: 920, category: 'Antipasti', spice_level: 'none' },
  { _id: 'menu-005', restaurant_id: '660000000000000000000002', name: 'Tiramisu', description: 'Mascarpone, espresso, savoiardi', price: 480, category: 'Dessert', spice_level: 'none' },
  { _id: 'menu-006', restaurant_id: '660000000000000000000003', name: 'Paneer Lababdar', description: 'Smoked tomato gravy, kasuri methi', price: 520, category: 'Mains', spice_level: 'medium' },
  { _id: 'menu-007', restaurant_id: '660000000000000000000003', name: 'Dum Biryani', description: 'Sealed handi, saffron, raita', price: 690, category: 'Mains', spice_level: 'hot' },
  { _id: 'menu-008', restaurant_id: '660000000000000000000004', name: 'Hot Wings', description: 'Crisp fried wings with chili dust', price: 260, category: 'Chicken', spice_level: 'hot' },
];

export const localReviews: LocalReview[] = [
  {
    _id: 'review-001',
    restaurant_id: '660000000000000000000001',
    body: 'Naru is meticulous without becoming precious: the rice lands warm, the fish is cut with restraint, and the room stays quiet enough for the craft to do the talking. It is a splurge, but one that feels honest.',
    verified: true,
    updated_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: 'review-002',
    restaurant_id: '660000000000000000000002',
    body: 'Foglia is one of the only kitchens in the city making fresh pasta from scratch every morning, and you can taste the difference in the cacio e pepe. The pizzas are Neapolitan-correct without being purist about it. Service is friendly without being chatty, which is the right register.',
    verified: true,
    updated_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: 'review-003',
    restaurant_id: '660000000000000000000003',
    body: 'Saffron & Smoke understands patience. Gravies are rounded rather than loud, breads arrive with char and chew, and the kitchen does not flatten North Indian cooking into generic richness. Order the dum dishes.',
    verified: true,
    updated_at: '2026-01-01T00:00:00.000Z',
  },
  {
    _id: 'review-004',
    restaurant_id: '660000000000000000000004',
    body: 'KFC RT Nagar is not trying to be a critic-table destination, but it earns its place for consistency, speed, and a dependable crunch. For a budget stop after work, it does exactly what it promises.',
    verified: true,
    updated_at: '2026-01-01T00:00:00.000Z',
  },
];

export function getLocalRestaurantById(id: string) {
  return localRestaurants.find((restaurant) => restaurant._id === id) ?? null;
}

export function getLocalRestaurantBundle(id: string) {
  return {
    restaurant: getLocalRestaurantById(id),
    menu: localMenuItems
      .filter((item) => item.restaurant_id === id)
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)),
    review: localReviews.find((review) => review.restaurant_id === id) ?? null,
  };
}

function averageMenuPrice(restaurantId: string) {
  const items = localMenuItems.filter((item) => item.restaurant_id === restaurantId);
  if (items.length === 0) return 0;
  return items.reduce((sum, item) => sum + item.price, 0) / items.length;
}

function priceRangeMatches(value: string, averagePrice: number) {
  if (value === '0-200') return averagePrice <= 200;
  if (value === '200-400') return averagePrice >= 200 && averagePrice <= 400;
  if (value === '400-600') return averagePrice >= 400 && averagePrice <= 600;
  if (value === '600-800') return averagePrice >= 600 && averagePrice <= 800;
  if (value === '800+') return averagePrice >= 800;
  return true;
}

export function queryLocalRestaurants(searchParams: URLSearchParams) {
  const area = searchParams.get('area');
  const cuisine = searchParams.get('cuisine');
  const priceRange = searchParams.get('price_range') ?? searchParams.get('price');
  const minRating = searchParams.get('min_rating');
  const spiceLevel = searchParams.get('spice_level') ?? searchParams.get('spice');
  const itemName = searchParams.get('item_name');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '12', 10);

  let filtered = [...localRestaurants];

  if (area) filtered = filtered.filter((restaurant) => restaurant.area.toLowerCase().includes(area.toLowerCase()));
  if (cuisine) filtered = filtered.filter((restaurant) => restaurant.cuisine.toLowerCase().includes(cuisine.toLowerCase()));
  if (minRating) filtered = filtered.filter((restaurant) => restaurant.faattsoo_rating >= parseFloat(minRating));
  if (priceRange) filtered = filtered.filter((restaurant) => priceRangeMatches(priceRange, averageMenuPrice(restaurant._id)));
  if (spiceLevel) {
    const ids = new Set(localMenuItems.filter((item) => item.spice_level === spiceLevel).map((item) => item.restaurant_id));
    filtered = filtered.filter((restaurant) => ids.has(restaurant._id));
  }
  if (itemName) {
    const ids = new Set(localMenuItems.filter((item) => item.name === itemName).map((item) => item.restaurant_id));
    filtered = filtered.filter((restaurant) => ids.has(restaurant._id));
  }

  filtered.sort((a, b) => b.faattsoo_rating - a.faattsoo_rating);

  const total = filtered.length;
  const data = filtered.slice((page - 1) * limit, page * limit);

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export function getLocalFilterOptions() {
  return {
    areas: [...new Set(localRestaurants.flatMap((restaurant) => restaurant.area.split(',').map((area) => area.trim())))].sort(),
    cuisines: [...new Set(localRestaurants.flatMap((restaurant) => restaurant.cuisine.split(',').map((cuisine) => cuisine.trim())))].sort(),
    priceRanges: ['0-200', '200-400', '400-600', '600-800', '800+'],
    menuItems: [...new Set(localMenuItems.map((item) => item.name))].sort(),
    spiceLevels: [...new Set(localMenuItems.map((item) => item.spice_level))].sort(),
  };
}
