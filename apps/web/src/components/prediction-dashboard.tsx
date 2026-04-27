'use client';

import { TrendingUp, Filter, Calendar, Users, DollarSign, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PredictionChart, TimeSeriesChart, EventComparisonChart } from './prediction-chart';

type EventData = {
  _id?: string;
  date: string;
  customers: number;
  revenue: number;
  event_type: string;
  holiday: boolean;
  event_nearby: boolean;
};

type EventStats = {
  total_days: number;
  avg_customers: number;
  avg_revenue: number;
  max_customers: number;
  min_customers: number;
};

export function PredictionDashboard() {
  const [selectedEventType, setSelectedEventType] = useState<string>('All');
  const [showHolidaysOnly, setShowHolidaysOnly] = useState(false);
  const [events, setEvents] = useState<EventData[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState<'7days' | '30days' | 'all'>('30days');
  const [eventAverages, setEventAverages] = useState<Record<string, number>>({});

  useEffect(() => {
    loadEventData();
  }, [selectedEventType, showHolidaysOnly]);

  const loadEventData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedEventType !== 'All') params.append('event_type', selectedEventType);
      if (showHolidaysOnly) params.append('holiday', 'true');

      const limit = dateRange === '7days' ? 7 : dateRange === '30days' ? 30 : 100;
      params.append('limit', limit.toString());

      const response = await fetch(`/api/filters/events?${params.toString()}`);
      const data = (await response.json()) as { data?: EventData[]; stats?: EventStats };

      if (response.ok) {
        setEvents(data.data || []);
        setStats(data.stats || null);

        // Calculate event type averages
        if (data.data) {
          const eventTypeAvgs: Record<string, number[]> = {};
          data.data.forEach((event) => {
            if (!eventTypeAvgs[event.event_type]) {
              eventTypeAvgs[event.event_type] = [];
            }
            eventTypeAvgs[event.event_type]?.push(event.customers);
          });

          const avgData: Record<string, number> = {};
          Object.entries(eventTypeAvgs).forEach(([type, values]) => {
            avgData[type] = values.reduce((a, b) => a + b, 0) / values.length;
          });
          setEventAverages(avgData);
        }
      }
    } catch (error) {
      console.error('Failed to load event data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const eventTypes = ['All', 'Concert', 'Festival', 'Sports', 'Other', 'None'];
  const eventIcons: Record<string, string> = {
    Concert: '🎵',
    Festival: '🎪',
    Sports: '⚽',
    Other: '🎉',
    None: '📅',
  };

  return (
    <section className="mt-10 space-y-6">
      <div>
        <p className="editorial-kicker flex items-center gap-2">
          <BarChart3 size={18} /> Prediction Dashboard
        </p>
        <h2 className="font-editorial mt-3 text-5xl font-black">Event Analytics & Insights</h2>
      </div>

      {/* Filters */}
      <div className="rounded-lg border border-white/10 bg-secondary p-6">
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <Filter size={18} /> Filters
        </h3>

        {/* Event Type Filter */}
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium">Event Type</label>
          <div className="flex flex-wrap gap-2">
            {eventTypes.map((type) => (
              <button
                key={type}
                onClick={() => setSelectedEventType(type)}
                className={`rounded-lg border-2 px-4 py-2 transition-all ${
                  selectedEventType === type
                    ? 'border-gold bg-gold/20 text-white'
                    : 'border-white/20 text-light hover:border-white/40'
                }`}
              >
                {type !== 'All' && eventIcons[type]} {type}
              </button>
            ))}
          </div>
        </div>

        {/* Holiday Filter */}
        <label className="mb-4 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={showHolidaysOnly}
            onChange={(e) => setShowHolidaysOnly(e.target.checked)}
            className="h-5 w-5 accent-gold"
          />
          <span className="font-medium">Show Holidays Only</span>
        </label>

        {/* Date Range */}
        <div>
          <label className="mb-2 block text-sm font-medium">Date Range</label>
          <div className="flex gap-2">
            {(['7days', '30days', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`rounded-lg border px-4 py-2 transition-all ${
                  dateRange === range
                    ? 'border-gold bg-gold/20'
                    : 'border-white/20 hover:border-white/40'
                }`}
              >
                {range === '7days'
                  ? 'Last 7 Days'
                  : range === '30days'
                    ? 'Last 30 Days'
                    : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
          <div className="rounded-lg border border-white/10 bg-secondary p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-light">Total Days</p>
                <p className="font-editorial text-3xl font-black">{stats.total_days}</p>
              </div>
              <Calendar size={24} className="text-gold" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-secondary p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-light">Avg Customers</p>
                <p className="font-editorial text-3xl font-black">{stats.avg_customers}</p>
              </div>
              <Users size={24} className="text-accent" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-secondary p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-light">Avg Revenue</p>
                <p className="font-editorial text-3xl font-black">
                  ₹{stats.avg_revenue.toLocaleString()}
                </p>
              </div>
              <DollarSign size={24} className="text-green-500" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-secondary p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-light">Peak Customers</p>
                <p className="font-editorial text-3xl font-black">{stats.max_customers}</p>
              </div>
              <TrendingUp size={24} className="text-blue-500" />
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-secondary p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-light">Lowest</p>
                <p className="font-editorial text-3xl font-black">{stats.min_customers}</p>
              </div>
              <BarChart3 size={24} className="text-orange-500" />
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {events.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <PredictionChart title="Customer Footfall Trends" data={events} metric="customers" />
          <PredictionChart title="Revenue Trends" data={events} metric="revenue" />

          {events.length > 1 && (
            <>
              <TimeSeriesChart
                title="Customer Trend Over Time"
                data={events.map((e) => ({
                  date: e.date,
                  value: e.customers,
                }))}
              />
              <TimeSeriesChart
                title="Revenue Trend Over Time"
                data={events.map((e) => ({
                  date: e.date,
                  value: e.revenue,
                }))}
              />
            </>
          )}

          {Object.keys(eventAverages).length > 0 && (
            <EventComparisonChart
              title="Average Customers by Event Type"
              eventTypes={eventTypes
                .filter((t) => t !== 'All')
                .map((type) => ({
                  name: type,
                  value: eventAverages[type] || 0,
                  icon: eventIcons[type] || '📊',
                }))}
              avgData={eventAverages}
            />
          )}
        </div>
      )}

      {/* Events Table */}
      {events.length > 0 && (
        <div className="rounded-lg border border-white/10 overflow-hidden bg-secondary">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 uppercase text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Event Type</th>
                <th className="px-4 py-3 font-semibold text-right">Customers</th>
                <th className="px-4 py-3 font-semibold text-right">Revenue</th>
                <th className="px-4 py-3 font-semibold text-center">Holiday</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-light">
                    Loading events...
                  </td>
                </tr>
              ) : (
                events.map((event, idx) => (
                  <tr
                    key={idx}
                    className="border-t border-white/10 transition-colors hover:bg-white/5"
                  >
                    <td className="px-4 py-3">{new Date(event.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1">
                        {eventIcons[event.event_type] || '📅'} {event.event_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{event.customers}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      ₹{event.revenue.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {event.holiday ? (
                        <span className="inline-block rounded-full bg-gold/20 px-2 py-1 text-xs font-semibold text-gold">
                          Holiday
                        </span>
                      ) : (
                        <span className="text-xs text-light">Regular</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Insights */}
      {events.length > 0 && (
        <div className="rounded-lg border border-white/10 bg-secondary p-6">
          <h3 className="mb-4 font-semibold">Key Insights</h3>
          <div className="space-y-2 text-sm text-light">
            <p>
              ✓ Average customers for{' '}
              {selectedEventType !== 'All' ? selectedEventType : 'selected events'}:{' '}
              {stats?.avg_customers}
            </p>
            <p>✓ Best performing day had {stats?.max_customers} customers</p>
            <p>✓ Average revenue per day: ₹{stats?.avg_revenue.toLocaleString()}</p>
            {showHolidaysOnly && (
              <p>✓ Showing holiday data only - adjust filters to see all events</p>
            )}
            {Object.entries(eventAverages).length > 0 && (
              <p>
                ✓ Most popular event type:{' '}
                {Object.entries(eventAverages).sort((a, b) => b[1] - a[1])[0]?.[0]} with avg{' '}
                {Math.round(Object.entries(eventAverages).sort((a, b) => b[1] - a[1])[0]?.[1] ?? 0)}{' '}
                customers
              </p>
            )}
          </div>
        </div>
      )}

      {events.length === 0 && !isLoading && (
        <div className="rounded-lg border border-white/10 bg-secondary p-6 text-center">
          <p className="text-light">
            No events found for the selected filters. Try adjusting your filters or date range.
          </p>
        </div>
      )}
    </section>
  );
}
