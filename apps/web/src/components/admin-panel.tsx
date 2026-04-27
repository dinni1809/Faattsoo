'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Edit2, MessageSquareQuote, Plus, Store, Trash2, Utensils, BarChart3 } from 'lucide-react';
import { PredictionDashboard } from './prediction-dashboard';

type Restaurant = {
  _id: string;
  name: string;
  area: string;
  cuisine: string;
  price_range: 'budget' | 'mid' | 'premium';
  faattsoo_rating: number;
  banner_image_url?: string;
  description?: string;
};

type MenuItem = {
  _id: string;
  restaurant_id: string;
  name: string;
  category: string;
  description?: string;
  price: number;
  spice_level: 'none' | 'mild' | 'medium' | 'hot' | 'very_hot';
};

type Review = {
  _id: string;
  restaurant_id: string;
  body: string;
};

const priceLabels = { budget: '₹', mid: '₹₹', premium: '₹₹₹' };
const tabs = [
  { id: 'restaurants', label: 'Restaurants', icon: Store },
  { id: 'menu', label: 'Menu', icon: Utensils },
  { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
  { id: 'predictions', label: 'Predictions', icon: BarChart3 },
] as const;

function fieldValue(form: HTMLFormElement, name: string) {
  const value = new FormData(form).get(name);
  return typeof value === 'string' ? value.trim() : '';
}

export function AdminPanel() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('restaurants');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('');
  const [restaurantModal, setRestaurantModal] = useState<Restaurant | 'new' | null>(null);
  const [menuModal, setMenuModal] = useState<MenuItem | 'new' | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [review, setReview] = useState<Review | null>(null);
  const [message, setMessage] = useState('');

  const selectedRestaurant = useMemo(
    () => restaurants.find((restaurant) => restaurant._id === selectedRestaurantId),
    [restaurants, selectedRestaurantId],
  );

  async function loadRestaurants() {
    const response = await fetch('/api/restaurants?limit=100');
    const json = (await response.json()) as unknown as { data: Restaurant[] };
    setRestaurants(json.data ?? []);
    setSelectedRestaurantId((current) => current || json.data?.[0]?._id || '');
  }

  async function loadMenu(restaurantId = selectedRestaurantId) {
    if (!restaurantId) return;
    const response = await fetch(`/api/menu?restaurant_id=${restaurantId}`);
    const json = (await response.json()) as unknown as { data: MenuItem[] };
    setMenu(json.data ?? []);
  }

  async function loadReview(restaurantId = selectedRestaurantId) {
    if (!restaurantId) return;
    const response = await fetch(`/api/reviews?restaurant_id=${restaurantId}`);
    const json = (await response.json()) as unknown as { data: Review | null };
    setReview(json.data ?? null);
  }

  useEffect(() => {
    void loadRestaurants();
  }, []);

  useEffect(() => {
    if (activeTab === 'menu') void loadMenu();
    if (activeTab === 'reviews') void loadReview();
  }, [activeTab, selectedRestaurantId]);

  async function saveRestaurant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const editing = restaurantModal && restaurantModal !== 'new' ? restaurantModal : null;
    const payload = {
      name: fieldValue(form, 'name'),
      area: fieldValue(form, 'area'),
      cuisine: fieldValue(form, 'cuisine'),
      price_range: fieldValue(form, 'price_range'),
      faattsoo_rating: Number(fieldValue(form, 'faattsoo_rating')),
      banner_image_url: fieldValue(form, 'banner_image_url') || undefined,
      description: fieldValue(form, 'description') || undefined,
    };

    const response = await fetch(
      editing ? `/api/admin/restaurants/${editing._id}` : '/api/admin/restaurants',
      {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );

    setMessage(response.ok ? 'Restaurant saved.' : 'Restaurant save failed.');
    if (response.ok) {
      setRestaurantModal(null);
      await loadRestaurants();
    }
  }

  async function deleteRestaurant(id: string) {
    if (!confirm('Delete this restaurant and its menu, review, and stats?')) return;
    const response = await fetch(`/api/admin/restaurants/${id}`, { method: 'DELETE' });
    setMessage(response.ok ? 'Restaurant deleted.' : 'Restaurant delete failed.');
    await loadRestaurants();
  }

  async function saveMenuItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const editing = menuModal && menuModal !== 'new' ? menuModal : null;
    const payload = {
      restaurant_id: selectedRestaurantId,
      name: fieldValue(form, 'name'),
      category: fieldValue(form, 'category'),
      description: fieldValue(form, 'description') || undefined,
      price: Number(fieldValue(form, 'price')),
      spice_level: fieldValue(form, 'spice_level'),
    };

    const response = await fetch(editing ? `/api/menu/${editing._id}` : '/api/menu', {
      method: editing ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing ? { ...payload, restaurant_id: undefined } : payload),
    });

    setMessage(response.ok ? 'Menu item saved.' : 'Menu item save failed.');
    if (response.ok) {
      setMenuModal(null);
      await loadMenu();
    }
  }

  async function deleteMenuItem(id: string) {
    const response = await fetch(`/api/menu/${id}`, { method: 'DELETE' });
    setMessage(response.ok ? 'Menu item deleted.' : 'Menu item delete failed.');
    await loadMenu();
  }

  async function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = fieldValue(event.currentTarget, 'body');
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ restaurant_id: selectedRestaurantId, body }),
    });
    setMessage(response.ok ? 'Verified review saved.' : 'Review must be at least 100 characters.');
    await loadReview();
  }

  return (
    <div className="grid min-h-screen bg-mid text-ink lg:grid-cols-[360px_1fr]">
      <aside className="flex flex-col bg-primary text-light">
        <div className="flex h-28 items-center gap-3 border-b border-white/10 px-8">
          <Utensils className="text-gold" size={32} />
          <span className="font-editorial text-3xl font-black text-white">Faattsoo</span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-gold">
            Editor
          </span>
        </div>
        <nav className="space-y-3 p-5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex w-full items-center gap-4 px-5 py-4 text-left text-xl font-semibold ${activeTab === tab.id ? 'bg-white/15 text-gold' : 'hover:bg-white/10'}`}
            >
              <tab.icon size={22} />
              {tab.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 p-8">
          <a href="/" className="font-semibold">
            Visit public site
          </a>
          <p className="mt-10 text-sm">admin@faattsoo.test</p>
        </div>
      </aside>

      <section>
        <header className="border-b border-border px-12 py-9">
          <p className="editorial-kicker">
            {activeTab === 'restaurants' ? 'Index' : activeTab === 'menu' ? 'Menu' : 'Reviews'}
          </p>
          <h1 className="font-editorial mt-2 text-5xl font-black capitalize">{activeTab}</h1>
          <p className="mt-2 text-xl text-muted">
            {activeTab === 'restaurants'
              ? 'Curate the index that diners trust.'
              : activeTab === 'menu'
                ? "Edit each restaurant's menu items."
                : 'One Faattsoo Verified review per restaurant. Make it count.'}
          </p>
        </header>

        <div className="p-12">
          {message ? (
            <div className="mb-6 border border-border bg-white px-5 py-3 text-muted">{message}</div>
          ) : null}

          {activeTab === 'restaurants' ? (
            <>
              <div className="mb-8 flex items-center justify-between">
                <p className="text-xl text-muted">{restaurants.length} restaurants</p>
                <button
                  onClick={() => setRestaurantModal('new')}
                  className="flex items-center gap-3 border border-ink bg-accent px-6 py-3 text-lg font-black text-white"
                >
                  <Plus /> Add restaurant
                </button>
              </div>
              <div className="overflow-hidden border border-border bg-white">
                <table className="w-full text-left text-lg">
                  <thead className="border-b border-border text-sm uppercase tracking-[0.14em] text-muted">
                    <tr>
                      <th className="px-4 py-4">Name ↕</th>
                      <th className="px-4 py-4">Area ↕</th>
                      <th className="px-4 py-4">Cuisine</th>
                      <th className="px-4 py-4">Price</th>
                      <th className="px-4 py-4">Rating ↕</th>
                      <th className="px-4 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {restaurants.map((restaurant) => (
                      <tr key={restaurant._id} className="border-b border-border last:border-b-0">
                        <td className="font-editorial px-4 py-5 text-2xl font-black">
                          {restaurant.name}
                        </td>
                        <td className="px-4 py-5 text-muted">{restaurant.area}</td>
                        <td className="px-4 py-5 text-muted">{restaurant.cuisine}</td>
                        <td className="px-4 py-5 font-semibold">
                          {priceLabels[restaurant.price_range]}
                        </td>
                        <td className="px-4 py-5">
                          <span className="font-semibold text-gold">
                            {restaurant.faattsoo_rating ? restaurant.faattsoo_rating.toFixed(1) : "N/A"}
                          </span>{' '}
                          / 10
                        </td>
                        <td className="space-x-5 px-4 py-5 text-right">
                          <button
                            onClick={() => setRestaurantModal(restaurant)}
                            aria-label="Edit restaurant"
                          >
                            <Edit2 />
                          </button>
                          <button
                            onClick={() => void deleteRestaurant(restaurant._id)}
                            aria-label="Delete restaurant"
                            className="text-accent"
                          >
                            <Trash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}

          {activeTab === 'menu' ? (
            <>
              <RestaurantPicker
                restaurants={restaurants}
                value={selectedRestaurantId}
                onChange={setSelectedRestaurantId}
              />
              <button
                onClick={() => setMenuModal('new')}
                className="my-8 flex items-center gap-3 border border-ink bg-accent px-6 py-3 text-lg font-black text-white"
              >
                <Plus /> Add items
              </button>
              <div className="space-y-4">
                {menu.map((item) => (
                  <article
                    key={item._id}
                    className="flex items-center justify-between border border-border bg-white p-6"
                  >
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.18em] text-muted">
                        {item.category}
                      </p>
                      <h2 className="font-editorial mt-2 text-3xl font-black">
                        {item.name}{' '}
                        <span className="font-sans text-base font-normal">₹{item.price}</span>
                      </h2>
                      <p className="mt-2 text-xl text-muted">{item.description}</p>
                      <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-muted">
                        {item.spice_level.replace('_', ' ')}
                      </p>
                    </div>
                    <div className="flex gap-6">
                      <button onClick={() => setMenuModal(item)}>
                        <Edit2 />
                      </button>
                      <button onClick={() => void deleteMenuItem(item._id)} className="text-accent">
                        <Trash2 />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : null}

          {activeTab === 'reviews' ? (
            <>
              <RestaurantPicker
                restaurants={restaurants}
                value={selectedRestaurantId}
                onChange={setSelectedRestaurantId}
              />
              <div className="mt-8 grid gap-10 lg:grid-cols-2">
                <form
                  onSubmit={(event) => void saveReview(event)}
                  className="border border-border bg-white p-8"
                >
                  <p className="editorial-kicker">Edit Review</p>
                  <textarea
                    name="body"
                    defaultValue={review?.body ?? ''}
                    className="field mt-6 min-h-[420px] py-4 font-editorial text-xl leading-relaxed"
                  />
                  <button className="mt-6 border border-ink bg-accent px-6 py-3 font-black text-white">
                    Save verified review
                  </button>
                </form>
                <div className="border border-border p-8">
                  <p className="editorial-kicker">Live Preview</p>
                  <p className="font-editorial mt-12 text-3xl leading-relaxed">
                    {review?.body || 'Select a restaurant to write or edit its verified review.'}
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {activeTab === 'predictions' ? (
            <div className="text-white">
              <PredictionDashboard />
            </div>
          ) : null}
        </div>
      </section>

      {restaurantModal ? (
        <RestaurantModal
          restaurant={restaurantModal === 'new' ? undefined : restaurantModal}
          onClose={() => setRestaurantModal(null)}
          onSubmit={saveRestaurant}
        />
      ) : null}
      {menuModal ? (
        <MenuModal
          item={menuModal === 'new' ? undefined : menuModal}
          restaurant={selectedRestaurant}
          onClose={() => setMenuModal(null)}
          onSubmit={saveMenuItem}
        />
      ) : null}
    </div>
  );
}

function RestaurantPicker({
  restaurants,
  value,
  onChange,
}: {
  restaurants: Restaurant[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block border border-border bg-white p-6">
      <span className="text-xs font-black uppercase tracking-[0.18em] text-muted">
        Choose restaurant
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field mt-3 max-w-lg"
      >
        {restaurants.map((restaurant) => (
          <option key={restaurant._id} value={restaurant._id}>
            {restaurant.name} · {restaurant.area}
          </option>
        ))}
      </select>
    </label>
  );
}

function RestaurantModal({
  restaurant,
  onClose,
  onSubmit,
}: {
  restaurant?: Restaurant;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4">
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="w-full max-w-4xl bg-mid p-8 text-ink shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-editorial text-4xl font-black">
              {restaurant ? 'Edit restaurant' : 'Add restaurant'}
            </h2>
            <p className="mt-2 text-xl text-muted">Add a restaurant to the verified index.</p>
          </div>
          <button type="button" onClick={onClose} className="text-3xl">
            ×
          </button>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <label>
            Name
            <input name="name" defaultValue={restaurant?.name} required className="field mt-2" />
          </label>
          <label>
            Area
            <input name="area" defaultValue={restaurant?.area} required className="field mt-2" />
          </label>
          <label>
            Cuisine
            <input
              name="cuisine"
              defaultValue={restaurant?.cuisine}
              required
              className="field mt-2"
            />
          </label>
          <label>
            Price range
            <select
              name="price_range"
              defaultValue={restaurant?.price_range ?? 'mid'}
              className="field mt-2"
            >
              <option value="budget">Budget · ₹</option>
              <option value="mid">Mid · ₹₹</option>
              <option value="premium">Premium · ₹₹₹</option>
            </select>
          </label>
          <label>
            Rating (1-10)
            <input
              name="faattsoo_rating"
              type="number"
              min="1"
              max="10"
              step="0.1"
              defaultValue={restaurant?.faattsoo_rating ?? 8}
              required
              className="field mt-2"
            />
          </label>
          <label>
            Banner image URL
            <input
              name="banner_image_url"
              defaultValue={restaurant?.banner_image_url}
              placeholder="https://..."
              className="field mt-2"
            />
          </label>
          <label className="md:col-span-2">
            Description
            <textarea
              name="description"
              defaultValue={restaurant?.description}
              className="field mt-2 min-h-28 py-3"
            />
          </label>
        </div>
        <div className="mt-8 flex justify-end gap-4">
          <button type="button" onClick={onClose} className="px-6 py-3 font-semibold">
            Cancel
          </button>
          <button className="border border-ink bg-accent px-6 py-3 font-black text-white">
            {restaurant ? 'Save restaurant' : 'Add restaurant'}
          </button>
        </div>
      </form>
    </div>
  );
}

function MenuModal({
  item,
  restaurant,
  onClose,
  onSubmit,
}: {
  item?: MenuItem;
  restaurant?: Restaurant;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4">
      <form
        onSubmit={(event) => void onSubmit(event)}
        className="w-full max-w-4xl bg-mid p-8 text-ink shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-editorial text-4xl font-black">
              {item ? 'Edit menu item' : 'Add menu items'}
            </h2>
            <p className="mt-2 text-xl text-muted">
              For {restaurant?.name ?? 'selected restaurant'}.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-3xl">
            ×
          </button>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <label>
            Name
            <input name="name" defaultValue={item?.name} required className="field mt-2" />
          </label>
          <label>
            Category
            <input
              name="category"
              defaultValue={item?.category}
              required
              placeholder="e.g. Mains"
              className="field mt-2"
            />
          </label>
          <label className="md:col-span-2">
            Description
            <textarea
              name="description"
              defaultValue={item?.description}
              className="field mt-2 min-h-20 py-3"
            />
          </label>
          <label>
            Price (₹)
            <input
              name="price"
              type="number"
              min="0"
              defaultValue={item?.price ?? 0}
              required
              className="field mt-2"
            />
          </label>
          <label>
            Spice level
            <select
              name="spice_level"
              defaultValue={item?.spice_level ?? 'mild'}
              className="field mt-2"
            >
              <option value="none">No spice</option>
              <option value="mild">Mild</option>
              <option value="medium">Medium</option>
              <option value="hot">Hot</option>
              <option value="very_hot">Very hot</option>
            </select>
          </label>
        </div>
        <div className="mt-8 flex justify-end gap-4">
          <button type="button" onClick={onClose} className="px-6 py-3 font-semibold">
            Cancel
          </button>
          <button className="border border-ink bg-accent px-6 py-3 font-black text-white">
            {item ? 'Save item' : 'Add item'}
          </button>
        </div>
      </form>
    </div>
  );
}
