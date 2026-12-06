import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return landingMetadata('comets', '/comets', { title: 'Famous Comets: Halley, Hale-Bopp, NEOWISE and 67P', description: "Where comets come from, why they grow tails near the Sun, and the stories behind the famous ones, including Halley's next visit in 2061." }, getCmsPage);
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'comet', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="comets"
      crumbs={[{ label: 'Comets' }]}
      fallback={{ eyebrow: 'Comets', title: 'Comets', subtitle: 'Lumps of ice and dust left over from when the planets formed. Get one close to the Sun and it grows a tail.' }}
      art={<PlanetOrb slug="comet" size={230} bodyType="comet" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
