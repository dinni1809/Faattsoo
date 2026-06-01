import { notFound } from 'next/navigation';
import { MapPin, Utensils } from 'lucide-react';

import {
  connectDB,
  getLocalRestaurantBundle,
  type LocalMenuItem,
  type LocalRestaurant,
  type LocalReview,
  MenuModel,
  RestaurantModel,
  ReviewModel,
} from '@faattsoo/data-access';
import { RatingDisplay, SpiceIndicator, VerifiedBadge } from '@faattsoo/ui';

const priceLabel: Record<string, string> = {
  budget: '₹',
  mid: '₹₹',
  premium: '₹₹₹',
};

export default async function RestaurantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let bundle: {
    restaurant: LocalRestaurant | null;
    rawMenu: LocalMenuItem[];
    review: LocalReview | null;
  };

  const localBundle = getLocalRestaurantBundle(id);
  bundle = {
    restaurant: localBundle.restaurant,
    rawMenu: localBundle.menu,
    review: localBundle.review,
  };

  try {
    await connectDB();
    const [dbRestaurant, dbMenu, dbReview] = await Promise.all([
      RestaurantModel.findById(id).lean(),
      MenuModel.find({ restaurant_id: id }).sort({ category: 1, name: 1 }).lean(),
      ReviewModel.findOne({ restaurant_id: id }).lean(),
    ]);

    if (dbRestaurant) {
      bundle = {
        restaurant: dbRestaurant as unknown as LocalRestaurant,
        rawMenu: dbMenu as unknown as LocalMenuItem[],
        review: dbReview as unknown as LocalReview | null,
      };
    }
  } catch (error) {
    console.error('DETAIL PAGE DB ERROR:', error);
  }

  const { restaurant, rawMenu, review } = bundle;

  if (!restaurant) {
    notFound();
  }

  const groupedMenu = rawMenu.reduce<Record<string, typeof rawMenu>>((groups, item) => {
    const items = groups[item.category] ?? [];
    items.push(item);
    groups[item.category] = items;
    return groups;
  }, {});

  return (
    <main className="min-h-screen bg-mid text-ink">
      <nav className="flex h-[84px] items-center justify-between border-t-4 border-primary bg-[#f1f3f8] px-6 shadow-sm">
        <a href="/" className="font-editorial flex items-center gap-3 text-3xl font-black">
          <Utensils />
          Faattsoo
        </a>
        <a href="/login" className="rounded-sm bg-ink px-5 py-3 font-bold text-white">
          Login
        </a>
      </nav>

      <section className="grid bg-primary text-white lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative min-h-[520px]">
          {restaurant.banner_image_url ? (
            <img src={restaurant.banner_image_url} alt={`${restaurant.name} banner`} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#143d6b,#f43f46)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <div className="absolute left-8 top-8">
            <VerifiedBadge />
          </div>
        </div>
        <div className="p-8 lg:p-14">
          <p className="editorial-kicker">Faattsoo Verified</p>
          <h1 className="font-editorial mt-4 text-6xl font-black leading-none">{restaurant.name}</h1>
          <p className="mt-5 flex flex-wrap items-center gap-3 text-xl text-light">
            <MapPin size={22} />
            {restaurant.area} <span>·</span> {restaurant.cuisine} <span>·</span> {priceLabel[restaurant.price_range]}
          </p>
          <div className="mt-8">
            <RatingDisplay rating={restaurant.faattsoo_rating} dark />
          </div>
          <p className="mt-8 max-w-xl text-2xl leading-relaxed text-light">
            {restaurant.description || 'An independently curated restaurant selected by Faattsoo editors for food, service, and value.'}
          </p>
        </div>
      </section>

      <section className="grid gap-10 px-6 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:px-12">
        <article className="border border-border bg-white p-8">
          <div className="flex items-center justify-between">
            <p className="editorial-kicker">Verified Review</p>
            <VerifiedBadge />
          </div>
          {review ? (
            <p className="font-editorial mt-8 text-2xl leading-relaxed text-ink">{review.body}</p>
          ) : (
            <p className="mt-8 text-muted">Our editors are still writing this verified review.</p>
          )}
        </article>

        <section>
          <p className="editorial-kicker">Menu</p>
          <h2 className="font-editorial mt-3 text-5xl font-black">What to order</h2>
          {rawMenu.length === 0 ? (
            <div className="mt-8 border border-border bg-white p-10 text-muted">Menu coming soon.</div>
          ) : (
            <div className="mt-8 space-y-6">
              {Object.entries(groupedMenu).map(([category, items]) => (
                <div key={category} className="border border-border bg-white">
                  <h3 className="border-b border-border px-6 py-4 text-xs font-black uppercase tracking-[0.22em] text-muted">{category}</h3>
                  {items.map((item) => (
                    <div key={item._id.toString()} className="flex items-start justify-between gap-6 border-b border-border/70 px-6 py-5 last:border-b-0">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h4 className="font-editorial text-2xl font-black">{item.name}</h4>
                          <SpiceIndicator spiceLevel={item.spice_level} />
                        </div>
                        {item.description ? <p className="mt-2 text-lg text-muted">{item.description}</p> : null}
                      </div>
                      <span className="font-semibold">₹{item.price}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
