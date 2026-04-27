import { clsx } from 'clsx';

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-md bg-slate-200', className)} />;
}

export function RestaurantCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden border border-border bg-white shadow-lg">
      <Skeleton className="h-80 w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5">
        <Skeleton className="mb-2 h-6 w-3/4" />
        <Skeleton className="mb-4 h-4 w-1/2" />
        <div className="mt-auto flex justify-between">
          <Skeleton className="h-8 w-1/3 rounded-full" />
          <Skeleton className="h-8 w-1/4 rounded-full" />
        </div>
      </div>
    </div>
  );
}
