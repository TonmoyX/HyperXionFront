'use client';
import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-xl px-5 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">Signal lost</p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-fg">Something went wrong</h1>
      <p className="mt-3 text-muted">We could not load this page. Please try again in a moment.</p>
      <button onClick={reset} className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-bg">
        Try again
      </button>
    </div>
  );
}
