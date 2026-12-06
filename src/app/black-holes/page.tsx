import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return landingMetadata('black-holes', '/black-holes', { title: 'Black Holes: How They Form and the Famous Ones We Know', description: 'What a black hole actually is, how astronomers find something that gives off no light, and the stories of M87*, Sagittarius A*, Cygnus X-1 and Gaia BH1.' }, getCmsPage);
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'black_hole', limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="black-holes"
      crumbs={[{ label: 'Black Holes' }]}
      fallback={{ eyebrow: 'Black holes', title: 'Black Holes', subtitle: 'Places where gravity wins so completely that not even light gets back out. Here are the ones astronomers know best.' }}
      art={<PlanetOrb slug="bh" size={230} bodyType="black_hole" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
