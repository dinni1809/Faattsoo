'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { FormEvent, useState } from 'react';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.get('email'),
        password: formData.get('password'),
      }),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      setError('Invalid email or password');
      return;
    }

    const { role } = (await response.json()) as { role: 'admin' | 'restaurant' };
    const next = searchParams.get('next');

    router.replace(next?.startsWith('/') ? next : role === 'admin' ? '/admin' : '/dashboard');
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-7">
      <label className="grid gap-2 text-lg font-medium">
        Email
        <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="field" />
      </label>
      <label className="grid gap-2 text-lg font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" required placeholder="••••••••" className="field" />
      </label>
      {error ? <p className="font-semibold text-accent">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="flex min-h-[48px] items-center justify-center gap-5 border border-ink bg-accent px-5 text-lg font-black text-white disabled:opacity-60"
      >
        {isSubmitting ? 'Signing in...' : 'Sign in'}
        <ArrowRight />
      </button>
    </form>
  );
}
