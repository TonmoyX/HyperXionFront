import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return pageMetadata({ title: 'Comets', description: 'Famous comets, their orbits and the missions that visited them.', path: '/comets' });
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'comet', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="comets"
      crumbs={[{ label: 'Universe', href: '/universe' }, { label: 'Comets' }]}
      fallback={{ eyebrow: 'Comets', title: 'Comets', subtitle: 'Icy wanderers of the Solar System.' }}
      art={<PlanetOrb slug="comet" size={230} bodyType="comet" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
