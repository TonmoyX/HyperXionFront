import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return landingMetadata('galaxies', '/galaxies', { title: 'Galaxies Explained: The Milky Way, Andromeda and Beyond', description: 'Spiral, elliptical and irregular galaxies with real distances and sizes. Start with our own Milky Way, then head out to Andromeda, M87 and the Sombrero.' }, getCmsPage);
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'galaxy', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="galaxies"
      crumbs={[{ label: 'Galaxies' }]}
      fallback={{ eyebrow: 'Galaxies', title: 'Galaxies', subtitle: 'Our Milky Way is one of maybe two trillion. These are the neighbours worth knowing.' }}
      art={<PlanetOrb slug="andromeda-galaxy" size={260} bodyType="galaxy" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
