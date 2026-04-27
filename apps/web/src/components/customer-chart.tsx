'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type StatRecord = {
  _id: string;
  date: string;
  customers: number;
  revenue: number;
};

export function CustomerChart({ restaurantId }: { restaurantId: string }) {
  const [data, setData] = useState<StatRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/daily-stats/${restaurantId}`);
        if (res.ok) {
          const json = (await res.json()) as unknown as { data: StatRecord[] };
          setData(json.data);
        }
      } catch (err) {
        console.error('Failed to load chart data', err);
      } finally {
        setLoading(false);
      }
    }
    void fetchData();
  }, [restaurantId]);

  if (loading) {
    return <div className="flex h-80 items-center justify-center text-muted">Loading chart...</div>;
  }

  if (data.length === 0) {
    return (
      <div className="flex h-80 flex-col items-center justify-center text-center text-muted">
        <p>No data yet.</p>
        <p className="text-sm">Start entering daily data to see your chart.</p>
      </div>
    );
  }

  const formattedData = data.map((d) => {
    const dateObj = new Date(d.date);
    return {
      ...d,
      formattedDate: dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  });

  return (
    <div className="h-80 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#c5ccd8" />
          <XAxis 
            dataKey="formattedDate" 
            stroke="#56627a" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          <YAxis 
            stroke="#56627a" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#c5ccd8' }}
            itemStyle={{ color: '#f43f46' }}
          />
          <Line 
            type="monotone" 
            dataKey="customers" 
            stroke="#f43f46" 
            strokeWidth={3} 
            dot={{ fill: '#f43f46', stroke: '#f43f46', strokeWidth: 2, r: 5 }} 
            activeDot={{ r: 7, fill: '#f43f46', stroke: '#ffffff' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
