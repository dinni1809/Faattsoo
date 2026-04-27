import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-primary px-5 text-white">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-gold">404</p>
        <h1 className="mt-2 text-3xl font-bold">Page not found</h1>
        <Link className="mt-6 inline-flex min-h-11 items-center rounded-md bg-accent px-5 font-semibold" href="/">
          Back to restaurants
        </Link>
      </div>
    </main>
  );
}
