'use client';

import { Brain, Sparkles, TrendingUp, Users, Zap } from 'lucide-react';
import { useState } from 'react';
import { usePrediction } from '../hooks/use-prediction';

type EventType = 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None';

const eventConfig: Record<
  EventType,
  { label: string; color: string; description: string; icon: string }
> = {
  Concert: {
    label: 'Concert',
    color: 'bg-purple-500/20 border-purple-500',
    description: 'Live music or concert event nearby',
    icon: '🎵',
  },
  Festival: {
    label: 'Festival',
    color: 'bg-blue-500/20 border-blue-500',
    description: 'Cultural or seasonal festival',
    icon: '🎪',
  },
  Sports: {
    label: 'Sports',
    color: 'bg-red-500/20 border-red-500',
    description: 'Sports event or tournament',
    icon: '⚽',
  },
  Other: {
    label: 'Other Event',
    color: 'bg-yellow-500/20 border-yellow-500',
    description: 'Other type of event',
    icon: '🎉',
  },
  None: {
    label: 'No Event',
    color: 'bg-gray-500/20 border-gray-500',
    description: 'No special event',
    icon: '📅',
  },
};

export function PredictionBlock() {
  const { predict, isLoading, error, result } = usePrediction();
  const [selectedEvent, setSelectedEvent] = useState<EventType>('None');
  const [isHoliday, setIsHoliday] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePredict = async () => {
    await predict(selectedEvent, isHoliday);
  };

  const confidencePercentage = result?.confidence ? Math.round(result.confidence * 100) : 0;
  const config = eventConfig[selectedEvent];

  return (
    <section className="mt-10 space-y-6">
      <p className="editorial-kicker flex items-center gap-2">
        <Brain size={18} /> ML Prediction
      </p>

      <h2 className="font-editorial text-5xl font-black">Tomorrow&apos;s footfall</h2>

      {/* Event Selection Panel */}
      <div className="rounded-lg border border-white/10 bg-secondary p-6">
        <h3 className="mb-4 text-xl font-semibold">Select Event Type</h3>
        <div className="grid gap-3 md:grid-cols-5">
          {(Object.keys(eventConfig) as EventType[]).map((event) => (
            <button
              key={event}
              onClick={() => setSelectedEvent(event)}
              className={`rounded-lg border-2 p-3 text-center transition-all ${selectedEvent === event ? eventConfig[event].color + ' border-current' : 'border-white/20 hover:border-white/40'}`}
            >
              <div className="text-2xl">{eventConfig[event].icon}</div>
              <div className="mt-2 text-sm font-medium">{eventConfig[event].label}</div>
            </button>
          ))}
        </div>

        {/* Holiday Toggle */}
        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 p-3">
          <input
            type="checkbox"
            checked={isHoliday}
            onChange={(e) => setIsHoliday(e.target.checked)}
            className="h-5 w-5 accent-gold"
          />
          <span className="font-medium">Public Holiday</span>
        </label>

        {/* Event Description Box */}
        <div className={`mt-4 rounded-lg border ${config.color} p-4`}>
          <div className="flex items-start gap-3">
            <span className="text-2xl">{config.icon}</span>
            <div>
              <h4 className="font-semibold">{config.label}</h4>
              <p className="text-sm text-light">{config.description}</p>
              {isHoliday && <p className="mt-1 text-sm text-gold">+ Public Holiday</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Main Prediction Panel */}
      <div className="mt-6 grid items-center gap-8 rounded-lg bg-primary p-8 text-white md:grid-cols-[1fr_auto]">
        <div>
          <p className="editorial-kicker">Faattsoo Forecast</p>

          <h3 className="font-editorial mt-4 text-4xl font-black">
            {result
              ? `${result.predicted_customers} customers expected`
              : "Predict tomorrow's footfall"}
          </h3>

          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-light">
            {result
              ? `Based on ${selectedEvent} events, historical trends${isHoliday ? ' and holiday patterns' : ''}`
              : 'We use ML to predict customer footfall based on events, holidays, and historical data.'}
          </p>

          {/* Prediction Stats */}
          {result && (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-white/10 p-4">
                <div className="flex items-center gap-2 text-sm text-light">
                  <Users size={16} /> Peak Time
                </div>
                <p className="mt-2 font-semibold">{result.peak_time}</p>
              </div>
              <div className="rounded-lg bg-white/10 p-4">
                <div className="flex items-center gap-2 text-sm text-light">
                  <Zap size={16} /> Confidence
                </div>
                <p className="mt-2 font-semibold">{confidencePercentage}%</p>
              </div>
              <div className="rounded-lg bg-white/10 p-4">
                <div className="flex items-center gap-2 text-sm text-light">
                  <TrendingUp size={16} /> Trend
                </div>
                <p className="mt-2 font-semibold">
                  {result.predicted_customers > 100 ? 'High' : 'Moderate'}
                </p>
              </div>
            </div>
          )}

          {error && <p className="mt-4 font-semibold text-red-400">{error}</p>}
        </div>

        <button
          onClick={() => {
            void handlePredict();
          }}
          disabled={isLoading}
          className="flex min-h-[50px] items-center justify-center gap-4 rounded-lg bg-gold px-10 text-lg font-black text-ink disabled:opacity-60"
        >
          <Sparkles />
          {isLoading ? 'Predicting...' : 'Predict now'}
        </button>
      </div>

      {/* Advanced Features Toggle */}
      <button
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="w-full rounded-lg border border-white/10 p-3 text-left font-medium hover:bg-white/5"
      >
        {showAdvanced ? '▼ Hide' : '▶ Show'} Advanced Information
      </button>

      {/* Advanced Information */}
      {showAdvanced && result?.features && (
        <div className="rounded-lg border border-white/10 bg-secondary p-6">
          <h4 className="mb-4 font-semibold">Prediction Features</h4>
          <div className="grid gap-4 text-sm md:grid-cols-2">
            <div>
              <span className="text-light">Previous Day Customers:</span>
              <p className="font-semibold">{String(result.features.previous_day_customers)}</p>
            </div>
            <div>
              <span className="text-light">Same Day Last Week:</span>
              <p className="font-semibold">{String(result.features.same_day_last_week)}</p>
            </div>
            <div>
              <span className="text-light">Similar Event Average:</span>
              <p className="font-semibold">
                {Math.round(Number(result.features.similar_event_avg))}
              </p>
            </div>
            <div>
              <span className="text-light">Day of Week:</span>
              <p className="font-semibold">
                {
                  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][
                    Number(result.features.day_of_week) - 1
                  ]
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
