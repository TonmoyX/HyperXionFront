'use client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/** Topic + level dropdowns for the document library; filters live in the URL. */
export function DocFilters({ basePath, topics, levels, topic, level }: { basePath: string; topics: string[]; levels: { value: string; label: string }[]; topic?: string; level?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const go = (next: { topic?: string; level?: string }) => {
    const p = new URLSearchParams();
    const t = next.topic ?? topic;
    const l = next.level ?? level;
    if (t) p.set('topic', t);
    if (l) p.set('level', l);
    const s = p.toString();
    start(() => router.push(`${basePath}${s ? `?${s}` : ''}`, { scroll: false }));
  };
  const select = 'w-full appearance-none rounded-full border border-line bg-surface/70 py-2.5 pl-4 pr-10 text-sm text-fg transition hover:border-accent/60 focus:border-accent focus:outline-none';
  const chevron = (
    <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted" width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
  return (
    <form action={basePath} method="get" className={`flex flex-col gap-3 sm:flex-row sm:items-center ${pending ? 'opacity-70' : ''}`} aria-busy={pending}>
      <label className="relative sm:w-64">
        <span className="sr-only">Topic</span>
        <select name="topic" value={topic ?? ''} onChange={(e) => go({ topic: e.target.value })} className={select}>
          <option value="">All topics</option>
          {topics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {chevron}
      </label>
      <label className="relative sm:w-64">
        <span className="sr-only">Level</span>
        <select name="level" value={level ?? ''} onChange={(e) => go({ level: e.target.value })} className={select}>
          <option value="">Any level</option>
          {levels.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
        {chevron}
      </label>
      {(topic || level) && (
        <button type="button" onClick={() => start(() => router.push(basePath, { scroll: false }))} className="text-sm text-accent hover:text-fg sm:ml-1">
          Clear filters
        </button>
      )}
      <noscript>
        <button type="submit" className="rounded-full border border-line px-4 py-2 text-sm text-fg">Apply</button>
      </noscript>
    </form>
  );
}
