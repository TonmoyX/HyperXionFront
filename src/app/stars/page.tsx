import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return pageMetadata({ title: 'Stars', description: 'Famous stars beyond the Sun: distances, sizes and spectral types.', path: '/stars' });
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'star', solarSystem: false, limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="stars"
      crumbs={[{ label: 'Universe', href: '/universe' }, { label: 'Stars' }]}
      fallback={{ eyebrow: 'Stars', title: 'Stars', subtitle: 'Famous stars beyond our Sun.' }}
      art={<PlanetOrb slug="rigel" size={230} bodyType="star" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
