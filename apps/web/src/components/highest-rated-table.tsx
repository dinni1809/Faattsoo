'use client';

import { Star } from 'lucide-react';
import { useEffect, useState } from 'react';

type TopRestaurant = {
  _id: string;
  name: string;
  area: string;
  faattsoo_rating: number;
};

export function HighestRatedTable() {
  const [restaurants, setRestaurants] = useState<TopRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTopRated() {
      try {
        const res = await fetch('/api/top-rated');
        if (res.ok) {
          const data = await res.json();
          setRestaurants(data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch top rated restaurants:', err);
      } finally {
        setLoading(false);
      }
    }
    void fetchTopRated();
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-white/5 rounded-sm" />
        ))}
      </div>
    );
  }

  if (restaurants.length === 0) return null;

  return (
    <div className="overflow-hidden border border-gold/30 bg-white/5 backdrop-blur-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gold/20 bg-gold/5">
            <th className="px-6 py-4 text-xs font-black uppercase tracking-[0.2em] text-gold">Rank</th>
            <th className="px-6 py-4 text-xs font-black uppercase tracking-[0.2em] text-gold">Restaurant</th>
            <th className="px-6 py-4 text-xs font-black uppercase tracking-[0.2em] text-gold">Location</th>
            <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-[0.2em] text-gold">Rating</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gold/10">
          {restaurants.map((restaurant, index) => (
            <tr key={restaurant._id} className="group hover:bg-gold/5 transition-colors">
              <td className="px-6 py-5 font-editorial text-2xl font-black text-white/50 group-hover:text-gold transition-colors">
                #{index + 1}
              </td>
              <td className="px-6 py-5">
                <p className="font-editorial text-xl font-black text-white">{restaurant.name}</p>
              </td>
              <td className="px-6 py-5 text-sm font-medium text-light/70 uppercase tracking-wider">
                {restaurant.area}
              </td>
              <td className="px-6 py-5 text-right">
                <div className="flex items-center justify-end gap-2">
                  <span className="font-editorial text-2xl font-black text-gold">{restaurant.faattsoo_rating.toFixed(1)}</span>
                  <Star size={16} className="fill-gold text-gold" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
