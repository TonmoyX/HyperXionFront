import Link from 'next/link';
import { JsonLd } from './JsonLd';
import { absoluteUrl } from '@/lib/site';

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: 'Home', href: '/' }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="text-line">/</span>}
              {it.href && i < all.length - 1 ? (
                <Link href={it.href} className="hover:text-fg">
                  {it.label}
                </Link>
              ) : (
                <span className="text-fg" aria-current={i === all.length - 1 ? 'page' : undefined}>
                  {it.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, ...(it.href && { item: absoluteUrl(it.href) }) })),
        }}
      />
    </>
  );
}
