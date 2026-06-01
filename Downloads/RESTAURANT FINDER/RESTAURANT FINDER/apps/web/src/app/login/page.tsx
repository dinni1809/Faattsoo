import { Suspense } from 'react';
import { Lock } from 'lucide-react';

import { LoginForm } from '../../components/login-form';

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-mid text-ink lg:grid-cols-2">
      <section className="flex min-h-[42vh] flex-col justify-between bg-primary p-10 text-white lg:min-h-screen lg:p-16">
        <a href="/" className="font-editorial flex items-center gap-4 text-3xl font-black">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold text-lg font-black leading-none text-primary" aria-hidden="true">
            F
          </span>
          Faattsoo
        </a>
        <div>
          <p className="editorial-kicker">For Our Partners</p>
          <h1 className="font-editorial mt-6 max-w-2xl text-5xl font-black leading-tight lg:text-6xl">
            Sign in to manage your tables and read your numbers.
          </h1>
          <p className="mt-10 max-w-2xl text-2xl leading-relaxed text-light">
            Restaurant operators see daily stats, weekly trends, and tomorrow&apos;s footfall prediction. Editors manage the curated index.
          </p>
        </div>
        <p className="hidden text-sm text-light lg:block">Editorially independent. Never crowdsourced.</p>
      </section>

      <section className="grid place-items-center p-8">
        <div className="w-full max-w-lg">
          <p className="editorial-kicker">Partner Sign In</p>
          <h2 className="font-editorial mt-4 text-5xl font-black">Welcome back</h2>
          <p className="mt-4 text-xl text-muted">Use your operator or editor credentials to continue.</p>
          <div className="mt-10">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <div className="mt-12 border border-border p-6 text-sm text-muted">
            <p className="mb-4 flex items-center gap-2 text-base font-black uppercase tracking-[0.12em]">
              <Lock size={16} />
              Demo Credentials
            </p>
            <p>
              <code>admin@faattsoo.test</code> / <code>admin123</code>
            </p>
            <p className="mt-2">
              <code>naru@faattsoo.test</code> / <code>operator123</code>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
