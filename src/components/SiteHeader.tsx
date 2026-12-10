import Link from 'next/link';
import type { NavItem, SiteSettings } from '@/lib/types';
import { NavLinks } from './NavLinks';
import { MobileNav } from './MobileNav';
import { MusicToggle } from './MusicToggle';

export function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label={`${name} home`}>
      <span className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 opacity-90 blur-[6px]" />
        <span className="relative h-5 w-5 rounded-full bg-gradient-to-br from-sky-200 to-indigo-400" />
        <span className="absolute h-9 w-3 rotate-[60deg] rounded-[50%] border border-sky-200/70" />
      </span>
      <span className="font-display text-lg font-semibold tracking-[0.18em] text-fg">{name.toUpperCase()}</span>
    </Link>
  );
}

export function SiteHeader({ nav, settings }: { nav: NavItem[]; settings: SiteSettings }) {
  const name = settings['site.identity']?.siteName ?? 'HyperXion';
  const music = settings['site.music'];
  return (
    <header className="sticky top-0 z-40 border-b border-line/50 bg-bg/95 md:bg-bg/70 md:backdrop-blur-xl">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-bg">
        Skip to content
      </a>
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo name={name} />
        <div className="flex items-center gap-3">
          <nav aria-label="Main">
            <NavLinks items={nav} />
          </nav>
          {music?.enabled && music.audio?.url && <MusicToggle src={music.audio.url} title={music.title} credit={music.credit} volume={music.volume} />}
          <MobileNav items={nav} />
        </div>
      </div>
    </header>
  );
}

export function AnnouncementBar({ settings }: { settings: SiteSettings }) {
  const a = settings['site.announcement'];
  if (!a?.enabled || !a.message) return null;
  const tone = a.tone === 'warning' ? 'from-amber-500/20 to-amber-400/5 text-amber-100' : a.tone === 'success' ? 'from-emerald-500/20 to-emerald-400/5 text-emerald-100' : 'from-sky-500/20 to-indigo-500/10 text-sky-100';
  const body = (
    <span>
      {a.message}
      {a.href && <span className="ml-2 font-semibold underline underline-offset-2">Learn more →</span>}
    </span>
  );
  return (
    <div className={`bg-gradient-to-r ${tone} border-b border-line/40 px-5 py-2 text-center text-sm`}>
      {a.href ? <Link href={a.href}>{body}</Link> : body}
    </div>
  );
}
