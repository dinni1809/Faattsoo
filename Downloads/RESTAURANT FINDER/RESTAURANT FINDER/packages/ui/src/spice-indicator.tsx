import type { SpiceLevel } from '@faattsoo/domain';
import clsx from 'clsx';

const spiceConfig: Record<SpiceLevel, { color: string; label: string }> = {
  none: { color: 'bg-green-500', label: 'Not Spicy' },
  mild: { color: 'bg-yellow-500', label: 'Mild' },
  medium: { color: 'bg-orange-500', label: 'Medium' },
  hot: { color: 'bg-red-500', label: 'Hot' },
  very_hot: { color: 'bg-red-700', label: 'Very Hot' },
};

export function SpiceIndicator({ spiceLevel }: { spiceLevel: SpiceLevel }) {
  if (spiceLevel === 'none') {
    return null;
  }

  const config = spiceConfig[spiceLevel];

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-primary/50 px-2 py-0.5 text-xs font-medium text-light"
      title={`Spice Level: ${config.label}`}
    >
      <span className={clsx('h-2 w-2 rounded-full', config.color)} aria-hidden="true" />
      {config.label}
    </span>
  );
}
