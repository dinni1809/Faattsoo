'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@faattsoo/ui';

type RestaurantFormValues = {
  name: string;
  area: string;
  cuisine: string;
  price_range: 'budget' | 'mid' | 'premium';
  faattsoo_rating: number;
  banner_image_url: string;
};

export function AdminRestaurantForm({
  restaurant,
  onSuccess,
  onCancel,
}: {
  restaurant?: RestaurantFormValues & { _id: string };
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm<RestaurantFormValues>({
    defaultValues: restaurant || {
      name: '',
      area: '',
      cuisine: '',
      price_range: 'mid',
      faattsoo_rating: 5,
      banner_image_url: '',
    },
  });

  useEffect(() => {
    if (restaurant) {
      reset(restaurant);
    } else {
      reset({
        name: '',
        area: '',
        cuisine: '',
        price_range: 'mid',
        faattsoo_rating: 5,
        banner_image_url: '',
      });
    }
  }, [restaurant, reset]);

  const onSubmit = async (data: RestaurantFormValues) => {
    setLoading(true);
    try {
      const url = restaurant ? `/api/admin/restaurants/${restaurant._id}` : `/api/admin/restaurants`;

      const res = await fetch(url, {
        method: restaurant ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errData = (await res.json()) as unknown as { error?: string };
        throw new Error(errData.error || 'Failed to save restaurant');
      }

      toast(`Restaurant ${restaurant ? 'updated' : 'created'} successfully`, 'success');
      onSuccess();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'An unexpected error occurred', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4 rounded-xl border border-white/10 bg-secondary p-6">
      <h2 className="text-xl font-bold">{restaurant ? 'Edit Restaurant' : 'Add New Restaurant'}</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Name</label>
          <input
            {...register('name', { required: true })}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Area</label>
          <input
            {...register('area', { required: true })}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Cuisine</label>
          <input
            {...register('cuisine', { required: true })}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Price Range</label>
          <select
            {...register('price_range')}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          >
            <option value="budget">Budget</option>
            <option value="mid">Mid</option>
            <option value="premium">Premium</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Rating (1-10)</label>
          <input
            type="number"
            step="0.1"
            min="1"
            max="10"
            {...register('faattsoo_rating', { required: true, valueAsNumber: true })}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-light">Banner Image URL</label>
          <input
            {...register('banner_image_url')}
            className="min-h-[44px] w-full rounded-md border border-white/20 bg-primary px-3 py-2 text-white"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-md px-4 py-2 font-medium text-light hover:bg-white/10"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] rounded-md bg-gold px-4 py-2 font-bold text-primary hover:bg-gold/90"
        >
          {loading ? 'Saving...' : 'Save Restaurant'}
        </button>
      </div>
    </form>
  );
}
