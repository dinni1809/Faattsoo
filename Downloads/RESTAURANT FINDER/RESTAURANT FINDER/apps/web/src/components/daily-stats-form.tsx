'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, type UseFormRegisterReturn } from 'react-hook-form';
import { z } from 'zod';

import { useToast } from '@faattsoo/ui';

const statsSchema = z.object({
  customers: z.number().min(0, 'Must be a positive number'),
  revenue: z.number().min(0, 'Must be a positive number'),
  event_nearby: z.boolean(),
  event_type: z.enum(['Concert', 'Festival', 'Sports', 'Other', 'None']),
  holiday: z.boolean(),
});

type StatsFormData = z.infer<typeof statsSchema>;

const eventTypeDescriptions: Record<string, string> = {
  Concert: 'Live music or concert event nearby',
  Festival: 'Cultural or seasonal festival',
  Sports: 'Sports event or tournament',
  Other: 'Other type of event',
  None: 'No event',
};

export function DailyStatsForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<StatsFormData>({
    resolver: zodResolver(statsSchema),
    defaultValues: {
      customers: 0,
      revenue: 0,
      event_nearby: false,
      event_type: 'None',
      holiday: false,
    },
  });

  const eventNearby = watch('event_nearby');
  const eventType = watch('event_type');

  async function onSubmit(data: StatsFormData) {
    setLoading(true);
    const response = await fetch('/api/daily-stats', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = (await response.json()) as unknown as { error?: string };
    setLoading(false);

    if (!response.ok) {
      toast(result.error || 'Failed to submit stats', 'error');
      return;
    }

    toast('Stats submitted successfully for today', 'success');
    reset();
    router.refresh();
  }

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="grid gap-6">
      <label className="grid gap-2 text-lg font-medium">
        Date
        <input value={today} readOnly className="field" />
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="grid gap-2 text-lg font-medium">
          Customers
          <input
            type="number"
            min={0}
            {...register('customers', { valueAsNumber: true })}
            className="field"
          />
          {errors.customers ? (
            <span className="text-sm text-accent">{errors.customers.message}</span>
          ) : null}
        </label>
        <label className="grid gap-2 text-lg font-medium">
          Revenue (₹)
          <input
            type="number"
            min={0}
            step="0.01"
            {...register('revenue', { valueAsNumber: true })}
            className="field"
          />
          {errors.revenue ? (
            <span className="text-sm text-accent">{errors.revenue.message}</span>
          ) : null}
        </label>
      </div>

      <SwitchField
        label="Nearby event"
        description="Concert, festival, or sports nearby"
        registration={register('event_nearby')}
      />

      {eventNearby && (
        <label className="grid gap-2 text-lg font-medium">
          Event Type
          <select {...register('event_type')} className="field">
            <option value="Concert">Concert</option>
            <option value="Festival">Festival</option>
            <option value="Sports">Sports</option>
            <option value="Other">Other</option>
          </select>
          {eventType && (
            <div className="mt-2 rounded-lg border border-gold bg-gold/10 p-3 text-sm">
              <p className="font-medium">{eventTypeDescriptions[eventType]}</p>
            </div>
          )}
        </label>
      )}

      <SwitchField
        label="Public holiday"
        description="National or local holiday"
        registration={register('holiday')}
      />
      <button
        disabled={loading}
        className="min-h-[48px] border border-ink bg-accent px-6 text-lg font-black text-white disabled:opacity-60"
      >
        {loading ? 'Submitting...' : 'Submit stats'}
      </button>
    </form>
  );
}

function SwitchField({
  label,
  description,
  registration,
}: {
  label: string;
  description: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between border border-border p-5">
      <span>
        <span className="block text-xl font-medium">{label}</span>
        <span className="text-muted">{description}</span>
      </span>
      <input type="checkbox" {...registration} className="h-6 w-11 accent-gold" />
    </label>
  );
}
