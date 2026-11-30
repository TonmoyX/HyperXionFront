import Link from 'next/link';
import type { ReactNode } from 'react';
import type { MissionStatus, MissionType, RoadmapStatus } from '@/lib/types';
import { MISSION_STATUS_LABEL, MISSION_TYPE_LABEL, ROADMAP_STATUS_LABEL } from '@/lib/format';

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{children}</p>;
}

export function SectionHeading({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string | null; action?: { label: string; href: string } }) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {action && (
        <Link href={action.href} className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent hover:text-fg">
          {action.label}
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, children, art }: { eyebrow?: string; title: string; subtitle?: string | null; children?: ReactNode; art?: ReactNode }) {
  const text = (
    <div>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="mt-2 max-w-4xl font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">{title}</h1>
      {subtitle && <p className="mt-3 max-w-2xl text-lg text-muted">{subtitle}</p>}
      {children}
    </div>
  );
  return (
    <header className="border-b border-line/60 pb-5 pt-6 sm:pt-10">
      <Container>
        {art ? (
          <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            {text}
            <div className="hidden justify-center md:flex">{art}</div>
          </div>
        ) : (
          text
        )}
      </Container>
    </header>
  );
}

export function ButtonLink({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: 'primary' | 'ghost' }) {
  const external = /^https?:\/\//.test(href);
  const cls =
    variant === 'primary'
      ? 'bg-accent text-bg hover:bg-sky-300 shadow-[0_0_30px_-8px_rgb(56_189_248/0.8)]'
      : 'border border-line bg-surface/60 text-fg hover:border-accent/60 hover:bg-elevated';
  const className = `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${cls}`;
  return external ? (
    <a href={href} className={className} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

const tone = {
  sky: 'bg-sky-400/10 text-sky-300 ring-sky-400/30',
  indigo: 'bg-indigo-400/10 text-indigo-300 ring-indigo-400/30',
  green: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30',
  amber: 'bg-amber-400/10 text-amber-300 ring-amber-400/30',
  red: 'bg-red-400/10 text-red-300 ring-red-400/30',
  slate: 'bg-slate-400/10 text-slate-300 ring-slate-400/30',
};
export type Tone = keyof typeof tone;

export function Badge({ children, color = 'slate' }: { children: ReactNode; color?: Tone }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tone[color]}`}>{children}</span>;
}

const MISSION_TONE: Record<MissionStatus, Tone> = { planned: 'indigo', in_progress: 'sky', on_hold: 'amber', completed: 'green', cancelled: 'red' };
export function MissionStatusBadge({ status }: { status: MissionStatus }) {
  return (
    <Badge color={MISSION_TONE[status]}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${status === 'in_progress' ? 'animate-pulse' : ''}`} />
      {MISSION_STATUS_LABEL[status]}
    </Badge>
  );
}

const ROADMAP_TONE: Record<RoadmapStatus, Tone> = { planned: 'indigo', in_progress: 'sky', on_hold: 'amber', completed: 'green' };
export function RoadmapStatusBadge({ status }: { status: RoadmapStatus }) {
  return <Badge color={ROADMAP_TONE[status]}>{ROADMAP_STATUS_LABEL[status]}</Badge>;
}

const TYPE_TONE: Record<MissionType, Tone> = { real_world: 'sky', historical: 'slate', conceptual: 'indigo', research_plan: 'indigo', proposed: 'amber' };
export function MissionTypeBadge({ type }: { type: MissionType }) {
  return <Badge color={TYPE_TONE[type]}>{MISSION_TYPE_LABEL[type]}</Badge>;
}

export function ProgressBar({ value, label = 'Progress', size = 'md' }: { value: number; label?: string; size?: 'sm' | 'md' }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className="font-medium text-fg tabular-nums">{v}%</span>
      </div>
      <div className={`overflow-hidden rounded-full bg-elevated ${size === 'sm' ? 'h-1.5' : 'h-2.5'}`} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function Card({ children, className = '', href }: { children: ReactNode; className?: string; href?: string }) {
  const cls = `group relative flex flex-col overflow-hidden rounded-2xl border border-line/70 bg-surface/70 backdrop-blur transition ${href ? 'hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_10px_40px_-18px_rgb(56_189_248/0.6)]' : ''} ${className}`;
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: { label: string; href: string } }) {
  return (
    <div className="rounded-2xl border border-dashed border-line p-8 text-center">
      <p className="font-display text-lg text-fg">{title}</p>
      {message && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{message}</p>}
      {action && (
        <div className="mt-5">
          <ButtonLink href={action.href} variant="ghost">
            {action.label}
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

export function Notice({ children, tone: t = 'indigo' }: { children: ReactNode; tone?: 'indigo' | 'amber' | 'sky' }) {
  const c = { indigo: 'border-indigo-400/30 bg-indigo-400/5 text-indigo-200', amber: 'border-amber-400/30 bg-amber-400/5 text-amber-200', sky: 'border-sky-400/30 bg-sky-400/5 text-sky-200' }[t];
  return <div className={`rounded-xl border px-4 py-3 text-sm ${c}`}>{children}</div>;
}
