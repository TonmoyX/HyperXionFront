import { RoundImage } from '../RoundImage';
import type { CmsSection } from '@/lib/types';
import { apiList, apiGet, qs, safe } from '@/lib/api';
import type { ArticleCard as A, BodyCard as B, MissionCard as M, MissionUpdate, QuizCard as Q, RoadmapItem } from '@/lib/types';
import { ArticleCard, BodyCard, MissionCard, QuizCard } from '../cards';
import { ButtonLink, Container, EmptyState, SectionHeading } from '../ui';
import { Markdown } from '../Markdown';
import { MediaImage } from '../MediaImage';
import { PlanetOrb } from '../PlanetOrb';
import { RoadmapList, UpdatesTimeline } from '../timeline';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- CMS block content is validated server-side per block type
type C = Record<string, any>;

/** Renders structured CMS blocks managed from the Admin Control Center. */
export async function SectionRenderer({ sections, isFirstHero = true, heroArt }: { sections: CmsSection[]; isFirstHero?: boolean; heroArt?: React.ReactNode }) {
  return (
    <>
      {sections.map((s, i) => (
        <Block key={s.id} section={s} first={isFirstHero && i === 0} heroArt={heroArt} />
      ))}
    </>
  );
}

async function Block({ section, first, heroArt }: { section: CmsSection; first: boolean; heroArt?: React.ReactNode }) {
  const c = section.content as C;
  switch (section.sectionKey) {
    case 'hero':
      return <Hero c={c} first={first} art={heroArt} />;
    case 'featured_bodies':
      return <FeaturedBodies c={c} />;
    case 'featured_missions':
      return <FeaturedMissions c={c} />;
    case 'latest_updates':
      return <LatestUpdates c={c} />;
    case 'roadmap_highlights':
      return <RoadmapHighlights c={c} />;
    case 'discoveries_quiz':
      return <DiscoveriesQuiz c={c} />;
    case 'about':
      return (
        <Band>
          <div className="grid items-center gap-8 rounded-3xl border border-line/70 bg-gradient-to-br from-surface to-elevated/60 p-8 sm:p-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-3xl font-semibold text-fg">{c.title}</h2>
              <Markdown source={c.bodyMd} className="mt-4" />
              {c.cta && (
                <div className="mt-6">
                  <ButtonLink href={c.cta.href} variant="ghost">
                    {c.cta.label} →
                  </ButtonLink>
                </div>
              )}
            </div>
            <div className="flex justify-center">{c.media ? <MediaImage media={c.media} className="rounded-2xl" sizes="400px" /> : <PlanetOrb slug="earth" size={200} />}</div>
          </div>
        </Band>
      );
    case 'rich_text':
      return (
        <Band narrow>
          {c.title && <h2 className="mb-6 font-display text-3xl font-semibold text-fg">{c.title}</h2>}
          <Markdown source={c.bodyMd} />
        </Band>
      );
    case 'cta':
      return (
        <Band>
          <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-r from-sky-500/15 via-indigo-500/10 to-transparent p-8 text-center">
            <h2 className="font-display text-3xl font-semibold text-fg">{c.title}</h2>
            {c.bodyMd && <Markdown source={c.bodyMd} className="mx-auto mt-3 max-w-xl" />}
            <div className="mt-6">
              <ButtonLink href={c.button.href}>{c.button.label}</ButtonLink>
            </div>
          </div>
        </Band>
      );
    case 'stats':
      return (
        <Band>
          {c.title && <SectionHeading title={c.title} />}
          <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {(c.items ?? []).map((it: { label: string; value: string }) => (
              <div key={it.label} className="rounded-2xl border border-line/70 bg-surface/70 p-6">
                <dt className="text-sm text-muted">{it.label}</dt>
                <dd className="mt-2 font-display text-3xl font-semibold text-fg">{it.value}</dd>
              </div>
            ))}
          </dl>
        </Band>
      );
    case 'faq':
      return (
        <Band narrow>
          {c.title && <h2 className="mb-6 font-display text-3xl font-semibold text-fg">{c.title}</h2>}
          <div className="divide-y divide-line/60 rounded-2xl border border-line/70 bg-surface/60">
            {(c.items ?? []).map((it: { question: string; answerMd: string }) => (
              <details key={it.question} className="group p-5">
                <summary className="cursor-pointer list-none font-medium text-fg">
                  <span className="mr-2 inline-block text-accent transition group-open:rotate-90">›</span>
                  {it.question}
                </summary>
                <Markdown source={it.answerMd} className="mt-3 text-sm" />
              </details>
            ))}
          </div>
        </Band>
      );
    case 'contact_info':
      return (
        <Band narrow>
          <div className="rounded-2xl border border-line/70 bg-surface/70 p-8">
            {c.title && <h2 className="font-display text-2xl font-semibold text-fg">{c.title}</h2>}
            {c.bodyMd && <Markdown source={c.bodyMd} className="mt-3" />}
            <dl className="mt-6 space-y-3 text-sm">
              {c.email && (
                <div className="flex gap-3">
                  <dt className="w-20 text-muted">Email</dt>
                  <dd>
                    <a className="text-accent hover:text-fg" href={`mailto:${c.email}`}>
                      {c.email}
                    </a>
                  </dd>
                </div>
              )}
              {c.address && (
                <div className="flex gap-3">
                  <dt className="w-20 text-muted">Address</dt>
                  <dd className="text-fg">{c.address}</dd>
                </div>
              )}
            </dl>
          </div>
        </Band>
      );
    default:
      return null;
  }
}

function Band({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return (
    <section className="cv-auto py-6 sm:py-8">
      <Container className={narrow ? 'max-w-3xl' : ''}>{children}</Container>
    </section>
  );
}

function Hero({ c, first, art }: { c: C; first: boolean; art?: React.ReactNode }) {
  const Title = first ? 'h1' : 'h2';
  return (
    <section className="relative isolate overflow-hidden">
      {c.backgroundMedia && (
        <div className="absolute inset-0 -z-10">
          <MediaImage media={c.backgroundMedia} priority className="h-full w-full object-cover opacity-75" />
          {/* Keep the headline readable on the left and blend into the page at the bottom. */}
          <div className="absolute inset-0 bg-gradient-to-r from-bg/90 via-bg/50 to-bg/10" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-bg" />
        </div>
      )}
      <Container className="grid items-center gap-8 py-10 sm:py-12 lg:grid-cols-[1.25fr_1fr]">
        <div>
          {c.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{c.eyebrow}</p>}
          <Title className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-fg sm:text-6xl">{c.title}</Title>
          {c.subtitle && <p className="mt-4 max-w-xl text-lg text-muted">{c.subtitle}</p>}
          {(c.primaryCta || c.secondaryCta) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {c.primaryCta && <ButtonLink href={c.primaryCta.href}>{c.primaryCta.label} ↘</ButtonLink>}
              {c.secondaryCta && (
                <ButtonLink href={c.secondaryCta.href} variant="ghost">
                  {c.secondaryCta.label}
                </ButtonLink>
              )}
            </div>
          )}
        </div>
        {first && c.image && (
          <div className="relative hidden items-center justify-center lg:flex">
            <RoundImage media={c.image} size={240} priority />
          </div>
        )}
        {first && !c.backgroundMedia && !c.image && art && <div className="relative hidden h-[260px] items-center justify-center lg:flex" aria-hidden>{art}</div>}
        {first && !c.backgroundMedia && !c.image && !art && (
          <div className="relative hidden h-[280px] lg:block" aria-hidden>
            <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/60" />
            <div className="absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-line/50" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <PlanetOrb slug="sun" size={110} />
            </div>
            <div className="absolute left-[12%] top-[38%]">
              <PlanetOrb slug="earth" size={34} />
            </div>
            <div className="absolute right-[8%] top-[14%]">
              <PlanetOrb slug="saturn" size={52} />
            </div>
            <div className="absolute bottom-[10%] right-[24%]">
              <PlanetOrb slug="mars" size={26} />
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

async function FeaturedBodies({ c }: { c: C }) {
  const limit = c.limit ?? 6;
  let r = await safe(apiList<B>(`/celestial-bodies${qs({ featured: true, limit })}`, ['celestial-bodies']), null);
  if (r && r.items.length === 0) r = await safe(apiList<B>(`/celestial-bodies${qs({ limit })}`, ['celestial-bodies']), null);
  return (
    <Band>
      <SectionHeading eyebrow="Solar System" title={c.title} subtitle={c.subtitle} action={{ label: 'View the Solar System', href: '/solar-system' }} />
      {r?.items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {r.items.map((b) => (
            <BodyCard key={b.id} body={b} />
          ))}
        </div>
      ) : (
        <EmptyState title="No celestial bodies published yet" />
      )}
    </Band>
  );
}

async function FeaturedMissions({ c }: { c: C }) {
  const limit = c.limit ?? 3;
  let r = await safe(apiList<M>(`/missions${qs({ featured: true, limit })}`, ['missions']), null);
  if (r && r.items.length === 0) r = await safe(apiList<M>(`/missions${qs({ limit })}`, ['missions']), null);
  return (
    <Band>
      <SectionHeading eyebrow="Missions" title={c.title} subtitle={c.subtitle} action={{ label: 'All missions', href: '/missions' }} />
      {r?.items.length ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {r.items.map((m) => (
            <MissionCard key={m.id} mission={m} />
          ))}
        </div>
      ) : (
        <EmptyState title="No missions published yet" />
      )}
    </Band>
  );
}

async function LatestUpdates({ c }: { c: C }) {
  const updates = await safe(apiGet<MissionUpdate[]>(`/mission-updates/latest${qs({ limit: c.limit ?? 5 })}`, ['missions', 'mission-updates']), []);
  return (
    <Band>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="Mission log" title={c.title} subtitle={c.subtitle} />
        {updates.length ? <UpdatesTimeline updates={updates} showMission /> : <EmptyState title="No updates yet" />}
      </div>
    </Band>
  );
}

async function RoadmapHighlights({ c }: { c: C }) {
  const items = await safe(apiGet<RoadmapItem[]>(`/roadmap/highlights${qs({ limit: c.limit ?? 4 })}`, ['missions', 'roadmap']), []);
  return (
    <Band>
      <SectionHeading eyebrow="Roadmap" title={c.title} subtitle={c.subtitle} action={{ label: 'Browse missions', href: '/missions' }} />
      {items.length ? (
        <RoadmapList items={items} showMission columns />
      ) : (
        <EmptyState title="No public roadmap items yet" />
      )}
    </Band>
  );
}

async function DiscoveriesQuiz({ c }: { c: C }) {
  const [articles, quizzes] = await Promise.all([
    safe(apiList<A>(`/articles${qs({ limit: c.articleLimit ?? 3 })}`, ['articles']), null),
    safe(apiList<Q>(`/quizzes${qs({ limit: 2 })}`, ['quizzes']), null),
  ]);
  return (
    <Band>
      <SectionHeading eyebrow="Learn" title={c.title} subtitle={c.subtitle} action={c.quizCta ?? { label: 'All discoveries', href: '/discoveries' }} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
          {(articles?.items ?? []).slice(0, 2).map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </div>
        <div className="grid gap-5">
          {(quizzes?.items ?? []).map((q) => (
            <QuizCard key={q.id} quiz={q} />
          ))}
        </div>
      </div>
    </Band>
  );
}
