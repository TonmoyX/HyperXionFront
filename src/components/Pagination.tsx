import Link from 'next/link';

export function Pagination({ page, totalPages, basePath, params = {} }: { page: number; totalPages: number; basePath: string; params?: Record<string, string | undefined> }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const u = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    if (p > 1) u.set('page', String(p));
    const s = u.toString();
    return `${basePath}${s ? `?${s}` : ''}`;
  };
  const cls = 'rounded-full border border-line px-4 py-2 text-sm hover:border-accent/60';
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 ? <Link className={cls} href={href(page - 1)} rel="prev">← Previous</Link> : <span className={`${cls} opacity-40`}>← Previous</span>}
      <span className="text-sm text-muted tabular-nums">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link className={cls} href={href(page + 1)} rel="next">Next →</Link> : <span className={`${cls} opacity-40`}>Next →</span>}
    </nav>
  );
}
