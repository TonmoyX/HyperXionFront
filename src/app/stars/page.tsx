import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { BodyCard } from '@/components/cards';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';

export async function generateMetadata() {
  return landingMetadata('stars', '/stars', { title: 'Famous Stars: Sirius, Betelgeuse, Polaris and More', description: 'How far away the best-known stars in the night sky are, how big they get, and why a few of them, like Betelgeuse, are close to the end of their lives.' }, getCmsPage);
}

export default async function Page() {
  const r = await safe(apiList<B>(`/celestial-bodies${qs({ bodyType: 'star', solarSystem: false, limit: 100 })}`, ['celestial-bodies']), null);
  return (
    <CategoryPage
      slug="stars"
      crumbs={[{ label: 'Stars' }]}
      fallback={{ eyebrow: 'Stars', title: 'Stars', subtitle: 'The bright ones you can find tonight, and a few you never will without a telescope.' }}
      art={<PlanetOrb slug="rigel" size={230} bodyType="star" />}
      empty={!r?.items.length}
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {r?.items.map((b) => <BodyCard key={b.id} body={b} />)}
      </div>
    </CategoryPage>
  );
}
