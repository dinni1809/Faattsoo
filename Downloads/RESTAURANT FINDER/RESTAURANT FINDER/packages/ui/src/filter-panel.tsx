'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

type FilterState = {
  area: string;
  cuisine: string;
  price_range: string;
  spice_level: string;
  min_rating: string;
  item_name: string;
};

const defaultFilters: FilterState = {
  area: '',
  cuisine: '',
  price_range: '',
  spice_level: '',
  min_rating: '1',
  item_name: '',
};

type FilterOptions = {
  areas: string[];
  cuisines: string[];
  priceRanges: string[];
  spiceLevels: string[];
  menuItems: string[];
};

// Dynamic fields will be built in the component using fetched options

function optionLabel(value: string) {
  const labels: Record<string, string> = {
    '0-200': 'Under ₹200',
    '200-400': '₹200 - ₹400',
    '400-600': '₹400 - ₹600',
    '600-800': '₹600 - ₹800',
    '800+': 'Over ₹800',
    none: 'No spice',
    mild: 'Mild',
    medium: 'Medium',
    hot: 'Hot',
    very_hot: 'Very hot',
  };

  return labels[value] ?? value;
}

export function FilterPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [options, setOptions] = useState<FilterOptions | null>(null);

  useEffect(() => {
    async function loadOptions() {
      try {
        const res = await fetch('/api/filters');
        if (res.ok) {
          const data = (await res.json()) as FilterOptions;
          setOptions(data);
        }
      } catch (err) {
        console.error('Failed to load filter options:', err);
      }
    }
    void loadOptions();
  }, []);

  useEffect(() => {
    setFilters({
      area: searchParams.get('area') || '',
      cuisine: searchParams.get('cuisine') || '',
      price_range: searchParams.get('price_range') || '',
      spice_level: searchParams.get('spice_level') || '',
      min_rating: searchParams.get('min_rating') || '1',
      item_name: searchParams.get('item_name') || '',
    });
  }, [searchParams]);

  const updateUrl = useCallback(
    (next: FilterState) => {
      const params = new URLSearchParams();
      Object.entries(next).forEach(([key, value]) => {
        if (value && !(key === 'min_rating' && value === '1')) {
          params.set(key, value);
        }
      });
      const queryString = params.toString();
      router.replace(`${pathname}${queryString ? `?${queryString}` : ''}`, { scroll: false });
    },
    [pathname, router],
  );

  const handleChange = useCallback(
    (key: keyof FilterState, value: string) => {
      const next = { ...filters, [key]: value };
      setFilters(next);
      updateUrl(next);
    },
    [filters, updateUrl],
  );

  const fields = options
    ? [
        { key: 'area' as const, label: 'Area', options: options.areas, empty: 'Any area' },
        { key: 'cuisine' as const, label: 'Cuisine', options: options.cuisines, empty: 'Any cuisine' },
        { key: 'price_range' as const, label: 'Price', options: options.priceRanges, empty: 'Any price' },
        { key: 'spice_level' as const, label: 'Spice', options: options.spiceLevels, empty: 'Any spice' },
        { key: 'item_name' as const, label: 'Menu Item', options: options.menuItems, empty: 'Any item' },
      ]
    : [];

  return (
    <div className="border border-border bg-white p-4 shadow-sm sm:p-6">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => (
          <label key={field.key} className="grid gap-3">
            <span className="text-xs font-black uppercase tracking-[0.18em] text-muted">{field.label}</span>
            <select
              value={filters[field.key]}
              onChange={(event) => handleChange(field.key, event.target.value)}
              className="field text-base"
            >
              <option value="">{field.empty}</option>
              {field.options.map((option) => (
                <option key={option} value={option}>
                  {optionLabel(option)}
                </option>
              ))}
            </select>
          </label>
        ))}

        <label className="grid gap-3">
          <span className="text-xs font-black uppercase tracking-[0.18em] text-muted">
            Min Rating · {filters.min_rating}.0
          </span>
          <input
            type="range"
            min="1"
            max="10"
            step="0.5"
            value={filters.min_rating}
            onChange={(event) => handleChange('min_rating', event.target.value)}
            className="mt-3 w-full accent-gold sm:mt-5"
          />
        </label>
      </div>
    </div>
  );
}
