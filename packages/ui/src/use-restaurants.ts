'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface RestaurantData {
  _id: string;
  name: string;
  area: string;
  cuisine: string;
  price_range: string;
  faattsoo_rating: number;
  banner_image_url?: string;
  description?: string;
}


interface UseRestaurantsResult {
  restaurants: RestaurantData[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  refetch: () => void;
  fetchNextPage: () => void;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
}

export function useRestaurants(): UseRestaurantsResult {
  const searchParams = useSearchParams();

  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchParams]);

  const fetchRestaurants = useCallback(async (pageToFetch: number, append = false) => {
    if (!append) setLoading(true);
    else setIsFetchingNextPage(true);
    setError(null);

    try {
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has('limit')) {
        params.set('limit', '12');
      }
      params.set('page', pageToFetch.toString());
      const response = await fetch(`/api/restaurants?${params.toString()}`);

      if (!response.ok) {
        throw new Error('Failed to fetch restaurants');
      }

      const result = (await response.json()) as {
        data: RestaurantData[];
        total: number;
        page: number;
        totalPages: number;
      };

      setRestaurants((prev) => {
        if (!append) return result.data || [];
        const existingIds = new Set(prev.map((r) => r._id));
        const newItems = (result.data || []).filter((r) => !existingIds.has(r._id));
        return [...prev, ...newItems];
      });
      setTotal(result.total || 0);
      setPage(result.page || 1);
      setTotalPages(result.totalPages || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      if (!append) setRestaurants([]);
    } finally {
      setLoading(false);
      setIsFetchingNextPage(false);
    }
  }, [searchParams]);

  useEffect(() => {
    void fetchRestaurants(currentPage, currentPage > 1);
  }, [fetchRestaurants, currentPage]);

  return {
    restaurants,
    loading,
    error,
    total,
    page,
    totalPages,
    refetch: () => {
      void fetchRestaurants(1, false);
      setCurrentPage(1);
    },
    fetchNextPage: () => {
      if (currentPage < totalPages && !isFetchingNextPage) {
        setCurrentPage((prev) => prev + 1);
      }
    },
    isFetchingNextPage,
    hasNextPage: currentPage < totalPages,
  };
}
