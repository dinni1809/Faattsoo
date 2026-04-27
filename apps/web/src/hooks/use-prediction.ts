import { useState } from 'react';

type PredictionResult = {
  predicted_customers: number;
  tomorrow_customers: number;
  peak_time: string;
  confidence?: number;
  features?: Record<string, unknown>;
};

export function usePrediction() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const predict = async (
    eventType?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None',
    isHoliday?: boolean,
  ) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: eventType, holiday: isHoliday }),
      });
      const data = (await res.json()) as unknown as {
        predicted_customers: number;
        tomorrow_customers: number;
        peak_time: string;
        confidence?: number;
        features?: Record<string, unknown>;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch prediction');
      }

      setResult({
        predicted_customers: data.predicted_customers,
        tomorrow_customers: data.tomorrow_customers,
        peak_time: data.peak_time,
        confidence: data.confidence,
        features: data.features,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return { predict, isLoading, error, result };
}
