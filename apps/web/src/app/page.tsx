'use client';

import { Suspense } from 'react';
import { BadgeCheck, ChefHat, MapPin, Sparkles, Star } from 'lucide-react';

import { FilterPanel, RestaurantCard, RestaurantCardSkeleton, useRestaurants } from '@faattsoo/ui';
import { HighestRatedTable } from '../components/highest-rated-table';

function RestaurantGrid() {
  const { restaurants, loading, error, total, fetchNextPage, hasNextPage, isFetchingNextPage } = useRestaurants();

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <RestaurantCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="border border-accent bg-white p-8 text-accent">{error}</div>;
  }

  if (restaurants.length === 0) {
    return <div className="border border-border bg-white p-12 text-center text-muted">No restaurants match these filters.</div>;
  }

  return (
    <>
      <p className="mb-6 text-lg text-muted">{total} restaurants</p>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {restaurants.map((restaurant) => (
          <RestaurantCard
            key={restaurant._id}
            restaurant={{
              id: restaurant._id,
              name: restaurant.name,
              area: restaurant.area,
              cuisine: restaurant.cuisine,
              priceRange: restaurant.price_range as 'budget' | 'mid' | 'premium',
              faattsooRating: restaurant.faattsoo_rating,
              bannerImageUrl: restaurant.banner_image_url,
              description: restaurant.description,
            }}
          />
        ))}
      </div>
      
      {hasNextPage && (
        <div className="mt-12 flex justify-center">
          <button 
            onClick={fetchNextPage} 
            disabled={isFetchingNextPage}
            className="border border-ink bg-white px-8 py-4 text-sm font-black uppercase tracking-widest hover:bg-mid hover:text-white transition-colors disabled:opacity-50"
          >
            {isFetchingNextPage ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof ChefHat; label: string; value: string }) {
  return (
    <div className="border-l border-gold/70 pl-5">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-gold">
        <Icon size={17} />
        {label}
      </p>
      <p className="font-editorial mt-3 text-5xl font-black text-white">{value}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-mid">
      <nav className="sticky top-0 z-40 flex min-h-[76px] items-center justify-between gap-3 border-t-4 border-primary bg-[#f1f3f8] px-4 text-ink shadow-sm sm:h-[84px] sm:px-6">
        <div className="flex min-w-0 items-center gap-4 sm:gap-7">
          <a href="/" className="font-editorial flex min-w-0 items-center gap-2 text-2xl font-black sm:gap-3 sm:text-3xl">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold text-base font-black leading-none text-primary" aria-hidden="true">
              F
            </span>
            Faattsoo
          </a>
          <a href="#discover" className="hidden text-lg font-semibold text-muted sm:inline">
            Discover
          </a>
        </div>
        <a href="/login" className="inline-flex min-h-11 min-w-[104px] items-center justify-center rounded-sm bg-[#101426] px-4 py-3 text-center text-base font-black leading-none sm:px-5" style={{ color: '#ffffff' }}>
          Login
        </a>
      </nav>

      <section className="bg-primary px-5 py-20 text-white sm:px-6 sm:py-32">
        <div className="max-w-5xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-4 py-2 text-sm font-black uppercase tracking-wider text-gold">
            <BadgeCheck size={16} />
            Faattsoo Verified
          </span>
          <h1 className="font-editorial mt-10 max-w-4xl text-5xl font-black leading-[0.98] sm:text-7xl md:text-8xl">
            Curated by us.
            <br />
            <span className="text-gold">Trusted</span> by you.
          </h1>
          <p className="mt-10 max-w-3xl text-xl leading-relaxed text-light sm:text-3xl">
            Faattsoo is an editorial guide to restaurants worth your time and money. Every rating is verified by our critics. No crowdsourcing. No paid placements. No noise.
          </p>
          <div className="mt-16 max-w-4xl">
            <p className="editorial-kicker mb-6 text-gold">Highest Rated Table for Today</p>
            <HighestRatedTable />
          </div>
        </div>
      </section>

      <section id="discover" className="px-5 py-16 md:px-8">
        <p className="editorial-kicker">Editor's Selection</p>
        <h2 className="font-editorial mt-4 text-4xl font-black text-ink sm:text-5xl">The highest rated tables right now</h2>
        <div className="mt-10">
          <Suspense fallback={<div className="text-muted">Loading filters...</div>}>
            <FilterPanel />
          </Suspense>
        </div>
        <div className="mt-12">
          <Suspense fallback={<div className="text-muted">Loading restaurants...</div>}>
            <RestaurantGrid />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
