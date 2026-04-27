'use client';

import { useEffect, useState } from 'react';

type ChartDataPoint = {
  date: string;
  customers: number;
  revenue: number;
  event_type: string;
};

type ChartProps = {
  title: string;
  data: ChartDataPoint[];
  metric: 'customers' | 'revenue';
};

export function PredictionChart({ title, data, metric }: ChartProps) {
  const [maxValue, setMaxValue] = useState(0);

  useEffect(() => {
    if (data.length > 0) {
      const values = data.map((d) => (metric === 'customers' ? d.customers : d.revenue));
      setMaxValue(Math.max(...values));
    }
  }, [data, metric]);

  if (data.length === 0) {
    return (
      <div className="rounded-lg border border-white/10 bg-secondary p-6">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-4 text-light">No data available</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-white/10 bg-secondary p-6">
      <h3 className="font-semibold">{title}</h3>

      <div className="mt-6 space-y-4">
        {data.map((point, idx) => {
          const value = metric === 'customers' ? point.customers : point.revenue;
          const percentage = (value / maxValue) * 100;
          const displayValue = metric === 'customers' ? value : `₹${value}`;

          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-light">{new Date(point.date).toLocaleDateString()}</span>
                <span className="font-semibold">{displayValue}</span>
              </div>
              <div className="relative h-8 overflow-hidden rounded-lg bg-white/5">
                <div
                  className="h-full bg-gradient-to-r from-gold to-accent transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white mix-blend-difference">
                  {point.event_type}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <div className="grid gap-4 text-sm">
          <div>
            <span className="text-light">
              Average {metric === 'customers' ? 'Customers' : 'Revenue'}:
            </span>
            <p className="font-semibold">
              {metric === 'customers'
                ? Math.round(data.reduce((sum, d) => sum + d.customers, 0) / data.length)
                : `₹${Math.round(data.reduce((sum, d) => sum + d.revenue, 0) / data.length)}`}
            </p>
          </div>
          <div>
            <span className="text-light">Total Data Points:</span>
            <p className="font-semibold">{data.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

type TimeSeriesData = {
  date: string;
  value: number;
};

export function TimeSeriesChart({ title, data }: { title: string; data: TimeSeriesData[] }) {
  if (data.length < 2) {
    return (
      <div className="rounded-lg border border-white/10 bg-secondary p-6">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-4 text-light">Insufficient data for trend analysis</p>
      </div>
    );
  }

  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue;

  // Calculate normalized positions for SVG line chart
  const points = data.map((d, idx) => {
    const x = (idx / (data.length - 1)) * 100;
    const y = 100 - ((d.value - minValue) / range) * 100;
    return { x, y, value: d.value };
  });

  const pathD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return (
    <div className="rounded-lg border border-white/10 bg-secondary p-6">
      <h3 className="font-semibold">{title}</h3>

      <div className="mt-6">
        <svg viewBox="0 0 100 100" className="h-48 w-full" preserveAspectRatio="none">
          {/* Grid */}
          <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
          <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />

          {/* Line */}
          <path d={pathD} stroke="rgba(255, 193, 7, 1)" strokeWidth="2" fill="none" />

          {/* Points */}
          {points.map((p, idx) => (
            <circle key={idx} cx={p.x} cy={p.y} r="1.5" fill="rgba(255, 193, 7, 1)" />
          ))}

          {/* Gradient fill under line */}
          <defs>
            <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255, 193, 7, 0.3)" />
              <stop offset="100%" stopColor="rgba(255, 193, 7, 0)" />
            </linearGradient>
          </defs>
          <path d={`${pathD} L 100 100 L 0 100 Z`} fill="url(#chartGradient)" />
        </svg>

        <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-light">High:</span>
            <p className="font-semibold">{Math.round(maxValue)}</p>
          </div>
          <div>
            <span className="text-light">Average:</span>
            <p className="font-semibold">
              {Math.round(values.reduce((a, b) => a + b, 0) / values.length)}
            </p>
          </div>
          <div>
            <span className="text-light">Low:</span>
            <p className="font-semibold">{Math.round(minValue)}</p>
          </div>
        </div>
      </div>

      {/* Data points list */}
      <div className="mt-4 max-h-32 space-y-2 overflow-y-auto border-t border-white/10 pt-4">
        {data.map((d, idx) => (
          <div key={idx} className="flex justify-between text-xs">
            <span className="text-light">{new Date(d.date).toLocaleDateString()}</span>
            <span className="font-semibold">{Math.round(d.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EventComparisonChart({
  title,
  eventTypes,
  avgData,
}: {
  title: string;
  eventTypes: { name: string; value: number; icon: string }[];
  avgData: Record<string, number>;
}) {
  const maxValue = Math.max(...eventTypes.map((e) => avgData[e.name] || 0));

  return (
    <div className="rounded-lg border border-white/10 bg-secondary p-6">
      <h3 className="font-semibold">{title}</h3>

      <div className="mt-6 space-y-4">
        {eventTypes.map((event) => {
          const value = avgData[event.name] || 0;
          const percentage = (value / maxValue) * 100;

          return (
            <div key={event.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span>{event.icon}</span>
                  <span className="text-light">{event.name}</span>
                </span>
                <span className="font-semibold">{Math.round(value)}</span>
              </div>
              <div className="relative h-6 overflow-hidden rounded-lg bg-white/5">
                <div
                  className="h-full bg-gradient-to-r from-accent to-gold transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
