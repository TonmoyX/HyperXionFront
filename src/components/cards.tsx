import type { ArticleCard as Article, BodyCard as Body, MissionCard as Mission, QuizCard as Quiz, SpacecraftCard as Craft } from '@/lib/types';
import { ARTICLE_KIND_LABEL, BODY_TYPE_LABEL, DIFFICULTY_LABEL, SPACECRAFT_STATUS_LABEL, SPACECRAFT_TYPE_LABEL, date, distanceKm, duration, lightYears, num, period, solarMasses } from '@/lib/format';
import { SpacecraftVisual } from './SpacecraftVisual';
import { Badge, Card, MissionStatusBadge, MissionTypeBadge, ProgressBar } from './ui';
import { BodyVisual } from './BodyVisual';
import { MediaImage } from './MediaImage';

/** Two headline stats per card, chosen by body type. */
function bodyStats(b: Body): [string, string][] {
  const ly = lightYears(b.distanceFromEarthLy) ?? '—';
  switch (b.bodyType) {
    case 'black_hole':
      return [['Mass', solarMasses(b.massKg) ?? '—'], ['From Earth', ly]];
    case 'galaxy':
      return [['Diameter', b.diameterLy ? `${num(b.diameterLy, 0)} ly` : '—'], ['From Earth', b.distanceFromEarthLy ? ly : 'We live here']];
    case 'comet':
      return [['Nucleus', b.diameterKm ? `~${num(b.diameterKm, 0)} km` : '—'], ['Orbit', period(b.orbitalPeriodDays) ?? 'Long-period']];
    case 'star':
      if (!b.isSolarSystem) return [['Spectral type', b.spectralType ?? '—'], ['From Earth', ly]];
      return [['Diameter', b.diameterKm ? `${num(b.diameterKm, 0)} km` : '—'], ['Type', 'G-type star']];
    default:
      return [['Diameter', b.diameterKm ? `${num(b.diameterKm, 0)} km` : '—'], ['From the Sun', distanceKm(b.meanDistanceFromSunKm) ?? '—']];
  }
}

const TYPE_TONE: Record<string, 'amber' | 'slate' | 'indigo' | 'red' | 'sky' | 'green'> = { star: 'amber', moon: 'slate', black_hole: 'red', comet: 'sky', galaxy: 'green' };

export function BodyCard({ body }: { body: Body }) {
  return (
    <Card href={`/celestial-bodies/${body.slug}`} className="p-5">
      <div className="flex h-28 items-center justify-center">
        <div className="transition-transform duration-500 group-hover:scale-105">
          <BodyVisual slug={body.slug} media={body.thumbnail} size={body.bodyType === 'star' || body.bodyType === 'black_hole' || body.bodyType === 'galaxy' ? 100 : 88} bodyType={body.bodyType} />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-fg">{body.name}</h3>
        <Badge color={TYPE_TONE[body.bodyType] ?? 'indigo'}>{BODY_TYPE_LABEL[body.bodyType]}</Badge>
      </div>
      {body.classification && <p className="mt-1 text-xs text-accent">{body.classification}</p>}
      {body.shortDescription && <p className="mt-2 line-clamp-3 text-sm text-muted">{body.shortDescription}</p>}
      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line/60 pt-3 text-xs">
        {bodyStats(body).map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted">{k}</dt>
            <dd className="mt-0.5 font-medium text-fg tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function MissionCard({ mission }: { mission: Mission }) {
  const cover = mission.thumbnail ?? mission.coverImage;
  return (
    <Card href={`/missions/${mission.slug}`}>
      {cover ? (
        <div className="aspect-[16/9] overflow-hidden">
          <MediaImage media={cover} sizes="(min-width:1024px) 33vw, 100vw" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </div>
      ) : (
        <div className="relative aspect-[16/7] overflow-hidden bg-gradient-to-br from-elevated via-surface to-bg">
          <div className="absolute -right-6 -top-6 opacity-80">
            <BodyVisual slug={(mission.destination ?? mission.slug).toLowerCase().split(/[\s(]/)[0]} media={null} size={120} />
          </div>
          <span className="absolute bottom-3 left-4 font-mono text-xs tracking-widest text-muted">{mission.missionCode}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <MissionStatusBadge status={mission.operationalStatus} />
          <MissionTypeBadge type={mission.missionType} />
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold text-fg">{mission.title}</h3>
        <p className="mt-1 text-xs text-muted">
          {[mission.organization, mission.destination].filter(Boolean).join(' · ')}
        </p>
        {mission.summary && <p className="mt-3 line-clamp-3 text-sm text-muted">{mission.summary}</p>}
        <div className="mt-auto pt-5">
          <ProgressBar value={mission.progressPercent} size="sm" />
        </div>
      </div>
    </Card>
  );
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Card href={`/articles/${article.slug}`}>
      {article.coverImage ? (
        <div className="aspect-[16/9] overflow-hidden">
          <MediaImage media={article.coverImage} sizes="(min-width:1024px) 33vw, 100vw" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </div>
      ) : (
        <div className="h-20 bg-[radial-gradient(circle_at_30%_20%,rgb(129_140_248/0.35),transparent_55%),radial-gradient(circle_at_80%_70%,rgb(56_189_248/0.3),transparent_50%)]" />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-muted">
          <Badge color={article.kind === 'discovery' ? 'sky' : article.kind === 'educational' ? 'green' : 'indigo'}>{ARTICLE_KIND_LABEL[article.kind]}</Badge>
          {article.publishedAt && <time dateTime={article.publishedAt}>{date(article.publishedAt, 'short')}</time>}
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold text-fg">{article.title}</h3>
        {article.summary && <p className="mt-2 line-clamp-3 text-sm text-muted">{article.summary}</p>}
      </div>
    </Card>
  );
}

export function QuizCard({ quiz }: { quiz: Quiz }) {
  return (
    <Card href={`/quiz/${quiz.slug}`} className="p-5">
      <div className="flex items-center gap-2">
        <Badge color={quiz.difficulty === 'beginner' ? 'green' : quiz.difficulty === 'intermediate' ? 'amber' : 'red'}>{DIFFICULTY_LABEL[quiz.difficulty]}</Badge>
        {quiz.category && <span className="text-xs text-muted">{quiz.category.name}</span>}
      </div>
      <h3 className="mt-3 font-display text-lg font-semibold text-fg">{quiz.title}</h3>
      {quiz.summary && <p className="mt-2 text-sm text-muted">{quiz.summary}</p>}
      <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-muted">
        <span>{quiz.questionCount} questions</span>
        {quiz.timeLimitSeconds && <span>· {duration(quiz.timeLimitSeconds)}</span>}
        <span className="ml-auto font-medium text-accent group-hover:text-fg">Start →</span>
      </div>
    </Card>
  );
}

const CRAFT_TONE = { active: 'green', planned: 'indigo', completed: 'sky', retired: 'slate', lost: 'red' } as const;

export function SpacecraftCard({ craft }: { craft: Craft }) {
  const img = craft.thumbnail ?? craft.coverImage;
  return (
    <Card href={`/spacecraft/${craft.slug}`}>
      <div className="aspect-[16/8] overflow-hidden bg-gradient-to-br from-elevated via-surface to-bg">
        <SpacecraftVisual type={craft.spacecraftType} media={img} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-2">
          <Badge color={CRAFT_TONE[craft.missionStatus]}>{SPACECRAFT_STATUS_LABEL[craft.missionStatus]}</Badge>
          <Badge color="indigo">{SPACECRAFT_TYPE_LABEL[craft.spacecraftType]}</Badge>
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold text-fg">{craft.name}</h3>
        <p className="mt-1 text-xs text-muted">{[craft.operator, craft.launchDate && `Launched ${date(craft.launchDate, 'short')}`].filter(Boolean).join(' · ')}</p>
        {craft.shortDescription && <p className="mt-3 line-clamp-3 text-sm text-muted">{craft.shortDescription}</p>}
        {craft.destination && <p className="mt-auto pt-4 text-xs text-accent">→ {craft.destination}</p>}
      </div>
    </Card>
  );
}
