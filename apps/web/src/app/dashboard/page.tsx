import { BarChart3, CalendarDays, Store, Trophy, Users } from 'lucide-react';
import { redirect } from 'next/navigation';

import { CustomerChart } from '../../components/customer-chart';
import { DailyStatsForm } from '../../components/daily-stats-form';
import { PredictionBlock } from '../../components/prediction-block';
import { getAuthFromCookie } from '../../lib/middleware';

export default async function DashboardPage() {
  const auth = await getAuthFromCookie();

  if (!auth || auth.role !== 'restaurant' || !auth.restaurantId) {
    redirect('/login');
  }

  return (
    <main className="admin-shell min-h-screen">
      <header className="border-b border-border px-12 py-8">
        <div className="flex items-center gap-4">
          <Store className="text-gold" />
          <div>
            <h1 className="font-editorial text-5xl font-black">Operator dashboard</h1>
            <p className="mt-1 text-xl text-muted">Today&apos;s numbers, this week&apos;s trend, tomorrow&apos;s forecast.</p>
          </div>
        </div>
      </header>

      <section className="grid gap-10 px-12 py-12 xl:grid-cols-[0.75fr_1.25fr]">
        <div>
          <p className="editorial-kicker flex items-center gap-2"><CalendarDays size={18} /> Daily Entry</p>
          <h2 className="font-editorial mt-3 text-5xl font-black">Submit today&apos;s numbers</h2>
          <div className="mt-7 border border-border bg-white p-8">
            <DailyStatsForm />
          </div>
        </div>

        <div>
          <p className="editorial-kicker flex items-center gap-2"><BarChart3 size={18} /> 7-Day Analytics</p>
          <h2 className="font-editorial mt-3 text-5xl font-black">This week at a glance</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-4">
            <Metric icon={Users} label="Customers" value="Live" />
            <Metric icon={Store} label="Revenue" value="₹" />
            <Metric icon={BarChart3} label="Avg / Day" value="Trend" />
            <Metric icon={Trophy} label="Best Day" value="Peak" />
          </div>
          <div className="mt-8 border border-border bg-white p-8">
            <p className="mb-6 text-sm font-black uppercase tracking-[0.2em] text-muted">Customers per day</p>
            <CustomerChart restaurantId={auth.restaurantId} />
          </div>
          <PredictionBlock />
        </div>
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="border border-border bg-white p-5">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-muted">
        <Icon size={18} />
        {label}
      </p>
      <p className="font-editorial mt-4 text-4xl font-black">{value}</p>
    </div>
  );
}
