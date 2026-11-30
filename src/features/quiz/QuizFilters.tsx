'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

interface Option {
  value: string;
  label: string;
}

/** Category + difficulty dropdowns on one row; changing either updates the URL (shareable, back-button friendly). */
export function QuizFilters({ categories, difficulties, category, difficulty }: { categories: Option[]; difficulties: Option[]; category?: string; difficulty?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const go = (next: { category?: string; difficulty?: string }) => {
    const p = new URLSearchParams();
    const c = next.category ?? category;
    const d = next.difficulty ?? difficulty;
    if (c) p.set('category', c);
    if (d) p.set('difficulty', d);
    const s = p.toString();
    startTransition(() => router.push(`/quiz${s ? `?${s}` : ''}`, { scroll: false }));
  };
  const select = 'w-full appearance-none rounded-full border border-line bg-surface/70 py-2.5 pl-4 pr-10 text-sm text-fg transition hover:border-accent/60 focus:border-accent focus:outline-none';
  const chevron = (
    <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
  return (
    <form action="/quiz" method="get" className={`flex flex-col gap-3 sm:flex-row sm:items-center ${pending ? 'opacity-70' : ''}`} aria-busy={pending}>
      <label className="relative sm:w-64">
        <span className="sr-only">Category</span>
        <select name="category" value={category ?? ''} onChange={(e) => go({ category: e.target.value })} className={select}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        {chevron}
      </label>
      <label className="relative sm:w-64">
        <span className="sr-only">Difficulty</span>
        <select name="difficulty" value={difficulty ?? ''} onChange={(e) => go({ difficulty: e.target.value })} className={select}>
          <option value="">Any difficulty</option>
          {difficulties.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
        {chevron}
      </label>
      {(category || difficulty) && (
        <button type="button" onClick={() => startTransition(() => router.push('/quiz', { scroll: false }))} className="text-sm text-accent hover:text-fg sm:ml-1">
          Clear filters
        </button>
      )}
      <noscript>
        <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm text-fg">Apply</button>
      </noscript>
    </form>
  );
}
