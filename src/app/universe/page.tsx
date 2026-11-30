import Link from 'next/link';
import { apiList, qs, safe } from '@/lib/api';
import type { BodyCard as B, SpacecraftCard as C } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { CategoryPage } from '@/components/universe/CategoryPage';
import { PlanetOrb } from '@/components/PlanetOrb';
import { SpacecraftVisual } from '@/components/SpacecraftVisual';
import { RocketVisual } from '@/components/RocketVisual';

export async function generateMetadata() {
  return pageMetadata({ title: 'Universe', description: 'Explore the Solar System, stars, galaxies, black holes, comets, spacecraft and rocket science.', path: '/universe' });
}

const total = (p: Promise<{ total: number }>) => safe(p.then((r) => r.total), 0);

export default async function UniversePage() {
  const [solar, holes, stars, galaxies, comets, craft, docs] = await Promise.all([
    total(apiList<B>(`/celestial-bodies${qs({ solarSystem: true, limit: 1 })}`, ['celestial-bodies'])),
    total(apiList<B>(`/celestial-bodies${qs({ bodyType: 'black_hole', limit: 1 })}`, ['celestial-bodies'])),
    total(apiList<B>(`/celestial-bodies${qs({ bodyType: 'star', solarSystem: false, limit: 1 })}`, ['celestial-bodies'])),
    total(apiList<B>(`/celestial-bodies${qs({ bodyType: 'galaxy', limit: 1 })}`, ['celestial-bodies'])),
    total(apiList<B>(`/celestial-bodies${qs({ bodyType: 'comet', limit: 1 })}`, ['celestial-bodies'])),
    total(apiList<C>(`/spacecraft${qs({ limit: 1 })}`, ['spacecraft'])),
    total(apiList<{ id: string }>(`/documents${qs({ collection: 'rocket-science', limit: 1 })}`, ['documents'])),
  ]);
  const cards = [
    { href: '/solar-system', title: 'Solar System', text: 'The Sun, eight planets, dwarf planets and their moons.', count: solar, unit: 'worlds', art: <PlanetOrb slug="saturn" size={88} /> },
    { href: '/black-holes', title: 'Black Holes', text: 'Supermassive giants and stellar remnants where light cannot escape.', count: holes, unit: 'black holes', art: <PlanetOrb slug="bh" size={110} bodyType="black_hole" /> },
    { href: '/stars', title: 'Stars', text: 'Red dwarfs, blue supergiants and the brightest stars in our sky.', count: stars, unit: 'stars', art: <PlanetOrb slug="betelgeuse" size={92} bodyType="star" /> },
    { href: '/galaxies', title: 'Galaxies', text: 'Spiral, elliptical and irregular islands of billions of stars.', count: galaxies, unit: 'galaxies', art: <PlanetOrb slug="andromeda-galaxy" size={120} bodyType="galaxy" /> },
    { href: '/comets', title: 'Comets', text: 'Icy visitors that grow glowing tails as they near the Sun.', count: comets, unit: 'comets', art: <PlanetOrb slug="comet" size={110} bodyType="comet" /> },
    { href: '/spacecraft', title: 'Spacecraft', text: 'Telescopes, probes, rovers and stations exploring for us.', count: craft, unit: 'spacecraft', art: <div className="h-28 w-40"><SpacecraftVisual type="space_telescope" /></div> },
    { href: '/rocket-science', title: 'Rocket Science', text: 'Free PDF guides on propulsion, orbits and spaceflight engineering.', count: docs, unit: 'PDF guides', art: <RocketVisual size={120} /> },
  ];
  return (
    <CategoryPage slug="universe" crumbs={[{ label: 'Universe' }]} fallback={{ eyebrow: 'Universe', title: 'Beyond our home planet', subtitle: 'Choose where to explore next.' }} art={<PlanetOrb slug="bh" size={240} bodyType="black_hole" />}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-surface/70 p-6 transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_10px_40px_-18px_rgb(56_189_248/0.6)]">
            <div className="flex h-36 items-center justify-center transition-transform duration-500 group-hover:scale-105">{c.art}</div>
            <h2 className="mt-4 font-display text-xl font-semibold text-fg">{c.title}</h2>
            <p className="mt-2 text-sm text-muted">{c.text}</p>
            <p className="mt-auto flex items-center justify-between pt-5 text-sm">
              <span className="text-muted">
                <span className="font-semibold text-fg tabular-nums">{c.count}</span> {c.unit}
              </span>
              <span className="font-medium text-accent group-hover:text-fg">Explore →</span>
            </p>
          </Link>
        ))}
      </div>
    </CategoryPage>
  );
}
