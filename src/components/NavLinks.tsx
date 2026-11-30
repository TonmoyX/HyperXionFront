'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/types';

const isActive = (pathname: string, href: string) => href !== '/' && (pathname === href || pathname.startsWith(`${href}/`));

/** Desktop navigation. Items with children (managed in the Navigation Manager) render as dropdowns. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <ul className="hidden items-center gap-1 lg:flex">
      {items.map((it) =>
        it.children.length ? (
          <Dropdown key={it.id} item={it} pathname={pathname} />
        ) : (
          <li key={it.id}>
            <NavAnchor item={it} active={isActive(pathname, it.href)} className="rounded-full px-3.5 py-2 text-sm" />
          </li>
        ),
      )}
    </ul>
  );
}

function NavAnchor({ item, active, className, onClick }: { item: NavItem; active: boolean; className: string; onClick?: () => void }) {
  const cls = `${className} transition ${active ? 'bg-elevated text-fg' : 'text-muted hover:text-fg'}`;
  return item.isExternal ? (
    <a href={item.href} rel="noopener noreferrer" target="_blank" className={cls} onClick={onClick}>
      {item.label}
    </a>
  ) : (
    <Link href={item.href} aria-current={active ? 'page' : undefined} className={cls} onClick={onClick}>
      {item.label}
    </Link>
  );
}

function Dropdown({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = isActive(pathname, item.href) || item.children.some((c) => isActive(pathname, c.href));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const enter = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const leave = () => {
    timer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <li ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm transition ${active || open ? 'bg-elevated text-fg' : 'text-muted hover:text-fg'}`}
      >
        {item.label}
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-2">
          <ul className="overflow-hidden rounded-2xl border border-line/80 bg-surface/95 p-2 shadow-2xl backdrop-blur-xl">
            {item.children.map((c) => (
              <li key={c.id}>
                <NavAnchor item={c} active={isActive(pathname, c.href)} className="block rounded-xl px-3.5 py-2.5 text-sm" onClick={() => setOpen(false)} />
              </li>
            ))}
            {item.href && item.href !== '#' && (
              <li className="mt-1 border-t border-line/60 pt-1">
                <Link href={item.href} onClick={() => setOpen(false)} className="block rounded-xl px-3.5 py-2.5 text-xs font-medium text-accent hover:bg-elevated">
                  View all {item.label.toLowerCase()} →
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </li>
  );
}
