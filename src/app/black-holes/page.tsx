import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return pageMetadata({ title: 'Black Holes', description: 'Supermassive and stellar-mass black holes with scientific data and sources.', path: '/black-holes' });
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'black_hole', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="black-holes"
      crumbs={[{ label: 'Universe', href: '/universe' }, { label: 'Black Holes' }]}
      fallback={{ eyebrow: 'Black holes', title: 'Black Holes', subtitle: 'Regions of space where gravity is so strong that not even light can escape.' }}
      art={<PlanetOrb slug="bh" size={230} bodyType="black_hole" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
