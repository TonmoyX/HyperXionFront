import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return pageMetadata({ title: 'Galaxies', description: 'Spiral, elliptical and irregular galaxies: distances, sizes and classifications.', path: '/galaxies' });
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'galaxy', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="galaxies"
      crumbs={[{ label: 'Universe', href: '/universe' }, { label: 'Galaxies' }]}
      fallback={{ eyebrow: 'Galaxies', title: 'Galaxies', subtitle: 'Vast islands of stars, gas and dust.' }}
      art={<PlanetOrb slug="andromeda-galaxy" size={260} bodyType="galaxy" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
