'use client';

import { useState, useEffect } from 'react';
import { useRestaurants, ConfirmModal, useToast } from '@faattsoo/ui';

interface Restaurant {
  _id: string;
  name: string;
  area: string;
  cuisine: string;
  price_range: 'budget' | 'mid' | 'premium';
  faattsoo_rating: number;
  banner_image_url: string;
}

export function AdminRestaurantTable({ onEdit }: { onEdit: (restaurant: Restaurant) => void }) {
  const { restaurants, loading, refetch } = useRestaurants();
  const { toast } = useToast();

  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Force refetch on mount to get fresh data
  useEffect(() => {
    refetch();
  }, [refetch]);

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/admin/restaurants/${deleteId}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const err = (await res.json()) as unknown as { error?: string };
        throw new Error(err.error || 'Failed to delete restaurant');
      }

      toast('Restaurant and all associated data deleted successfully', 'success');
      refetch();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'An unexpected error occurred', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) return <div className="text-light">Loading restaurants...</div>;

  if (restaurants.length === 0) {
    return <div className="text-light">No restaurants found. Create one to get started.</div>;
  }

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-white/10 bg-secondary">
        <table className="w-full text-left text-sm text-light">
          <thead className="bg-white/5 uppercase text-white">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Area</th>
              <th className="px-4 py-3 font-semibold">Rating</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((rest) => (
              <tr key={rest._id} className="border-t border-white/10 transition-colors hover:bg-white/5">
                <td className="px-4 py-3 font-medium text-white">{rest.name}</td>
                <td className="px-4 py-3">{rest.area}</td>
                <td className="px-4 py-3">{rest.faattsoo_rating} / 10</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => onEdit(rest as unknown as Restaurant)} className="mr-3 font-medium text-gold hover:underline">
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(rest._id)}
                    className="font-medium text-accent hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => void handleDelete()}
        title="Delete Restaurant"
        message="Are you sure you want to delete this restaurant? This will permanently delete its menu items, verified review, and all daily stats data. This action cannot be undone."
        confirmText="Delete"
        isDestructive={true}
      />
    </>
  );
}
