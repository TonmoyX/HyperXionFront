import Link from 'next/link';
import { apiList, qs, safe } from '@/lib/api';
import type { SpacecraftCard as C, SpacecraftType } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { SPACECRAFT_TYPE_LABEL } from '@/lib/format';
import { SpacecraftCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { SpacecraftVisual } from '@/components/SpacecraftVisual';

export async function generateMetadata() {
  return pageMetadata({ title: 'Spacecraft', description: 'Probes, telescopes, rovers and space stations exploring the universe.', path: '/spacecraft' });
}

const TYPES = Object.keys(SPACECRAFT_TYPE_LABEL) as SpacecraftType[];

export default async function SpacecraftPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const sp = await searchParams;
  const type = TYPES.includes(sp.type as SpacecraftType) ? sp.type : undefined;
  const [r, all] = await Promise.all([
    safe(apiList<C>(`/spacecraft${qs({ type, limit: 100 })}`, ['spacecraft']), null),
    safe(apiList<C>(`/spacecraft${qs({ limit: 100 })}`, ['spacecraft']), null),
  ]);
  const present = TYPES.filter((t) => all?.items.some((c) => c.spacecraftType === t));
  const chip = (label: string, href: string, active: boolean) => (
    <Link key={href} href={href} className={`rounded-full border px-3.5 py-1.5 text-sm ${active ? 'border-accent bg-accent/10 text-fg' : 'border-line text-muted hover:text-fg'}`}>
      {label}
    </Link>
  );
  return (
    <CategoryPage
      slug="spacecraft"
      crumbs={[{ label: 'Universe', href: '/universe' }, { label: 'Spacecraft' }]}
      fallback={{ eyebrow: 'Spacecraft', title: 'Spacecraft', subtitle: 'The machines that explore space for us.' }}
      art={<div className="h-56 w-80"><SpacecraftVisual type="probe" /></div>}
      empty={!all?.items.length}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {chip('All', '/spacecraft', !type)}
        {present.map((t) => chip(SPACECRAFT_TYPE_LABEL[t], `/spacecraft?type=${t}`, type === t))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {r?.items.map((c) => <SpacecraftCard key={c.id} craft={c} />)}
      </div>
    </CategoryPage>
  );
}
