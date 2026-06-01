import type { Restaurant } from '@faattsoo/domain';
import { BadgeCheck, MapPin } from 'lucide-react';

const priceLabel: Record<string, string> = {
  budget: '₹',
  mid: '₹₹',
  premium: '₹₹₹',
};

export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/70 bg-gold/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-gold">
      <BadgeCheck aria-hidden="true" size={14} />
      Faattsoo Verified
    </span>
  );
}

export function RatingDisplay({ rating, dark = false }: { rating?: number; dark?: boolean }) {
  return (
    <span className={dark ? 'font-editorial text-4xl font-black text-white' : 'font-semibold text-ink'}>
      <span className="text-gold">{rating ? rating.toFixed(1) : 'N/A'}</span>
      <span className={dark ? 'text-base text-white' : 'text-sm text-muted'}> / 10</span>
    </span>
  );
}

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <a
      href={`/restaurant/${restaurant.id}`}
      className="group block overflow-hidden border border-border bg-white shadow-[0_12px_30px_rgba(16,20,38,0.14)] transition hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(16,20,38,0.18)]"
    >
      <div className="relative h-[450px] max-h-[52vw] min-h-[300px] overflow-hidden bg-secondary">
        {restaurant.bannerImageUrl ? (
          <img
            src={restaurant.bannerImageUrl}
            alt={`${restaurant.name} banner`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-[linear-gradient(135deg,#143d6b,#f43f46)]" aria-hidden="true" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
        <div className="absolute left-4 top-4">
          <VerifiedBadge />
        </div>
        <div className="absolute bottom-4 right-4 rounded-full bg-white/90 px-4 py-2">
          <RatingDisplay rating={restaurant.faattsooRating} />
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-editorial text-2xl font-black text-ink">{restaurant.name}</h3>
            <p className="mt-2 flex items-center gap-2 text-muted">
              <MapPin size={17} />
              {restaurant.area} <span>·</span> {restaurant.cuisine}
            </p>
          </div>
          <span className="font-semibold text-muted">{priceLabel[restaurant.priceRange]}</span>
        </div>
        {'description' in restaurant && typeof restaurant.description === 'string' ? (
          <p className="mt-5 line-clamp-2 text-[17px] leading-7 text-muted">{restaurant.description}</p>
        ) : null}
      </div>
    </a>
  );
}
