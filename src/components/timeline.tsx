import Link from 'next/link';
import type { Milestone, MissionUpdate, RoadmapItem } from '@/lib/types';
import { date } from '@/lib/format';
import { Markdown } from './Markdown';
import { ProgressBar, RoadmapStatusBadge, Badge } from './ui';

export function UpdatesTimeline({ updates, showMission = false, full = false }: { updates: MissionUpdate[]; showMission?: boolean; full?: boolean }) {
  return (
    <ol className="relative space-y-6 border-l border-line pl-6">
      {updates.map((u) => (
        <li key={u.id} className="relative">
          <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-bg bg-accent shadow-[0_0_12px_rgb(56_189_248/0.8)]" />
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {u.eventDate && <time dateTime={u.eventDate}>{date(u.eventDate)}</time>}
            <Badge color="slate">{u.updateType}</Badge>
            {showMission && u.mission && (
              <Link href={`/missions/${u.mission.slug}`} className="text-accent hover:text-fg">
                {u.mission.title}
              </Link>
            )}
          </div>
          <h3 className="mt-1.5 font-display text-lg font-semibold text-fg">{u.title}</h3>
          {u.summary && <p className="mt-1 text-muted">{u.summary}</p>}
          {full && u.contentMd && <Markdown source={u.contentMd} className="mt-3" />}
        </li>
      ))}
    </ol>
  );
}

export function RoadmapList({ items, showMission = false, columns = false }: { items: RoadmapItem[]; showMission?: boolean; columns?: boolean }) {
  return (
    <div className={columns ? 'grid gap-4 md:grid-cols-2' : 'space-y-3'}>
      {items.map((it, i) => (
        <article key={it.id} className="rounded-2xl border border-line/70 bg-surface/70 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-elevated text-xs font-semibold text-accent">{i + 1}</span>
              <div>
                <h3 className="font-display font-semibold text-fg">{it.title}</h3>
                <p className="mt-0.5 text-xs text-muted">
                  {showMission && it.mission && (
                    <Link href={`/missions/${it.mission.slug}/roadmap`} className="text-accent hover:text-fg">
                      {it.mission.title} ·{' '}
                    </Link>
                  )}
                  {it.completedAt ? `Completed ${date(it.completedAt)}` : it.targetDate ? `Target ${date(it.targetDate)}` : 'Date to be announced'}
                </p>
              </div>
            </div>
            <RoadmapStatusBadge status={it.status} />
          </div>
          {it.descriptionMd && <Markdown source={it.descriptionMd} className="mt-3 text-sm" />}
          <div className="mt-3">
            <ProgressBar value={it.progressPercent} size="sm" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function MilestoneList({ items }: { items: Milestone[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {items.map((m) => (
        <li key={m.id} className="flex items-start gap-3 rounded-xl border border-line/70 bg-surface/60 p-4">
          <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${m.status === 'completed' ? 'bg-emerald-400' : m.status === 'in_progress' ? 'bg-accent' : 'bg-line'}`} />
          <div className="min-w-0">
            <p className="font-medium text-fg">{m.title}</p>
            <p className="text-xs text-muted">{m.completedAt ? `Completed ${date(m.completedAt)}` : m.targetDate ? `Target ${date(m.targetDate)}` : 'TBA'}</p>
            {m.description && <p className="mt-1 text-sm text-muted">{m.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
