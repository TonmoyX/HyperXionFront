'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { NavItem } from '@/lib/types';

export function MobileNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  const link = (it: NavItem, indent = false) => (
    <Link key={it.id} href={it.href} className={`block rounded-lg px-3 py-2.5 ${indent ? 'pl-7 text-sm' : ''} ${pathname === it.href || pathname.startsWith(`${it.href}/`) ? 'bg-elevated text-fg' : 'text-muted hover:text-fg'}`}>
      {it.label}
    </Link>
  );
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu" className="rounded-lg border border-line p-2 text-fg">
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
          {open ? <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /> : <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" className="absolute inset-x-0 top-full max-h-[80vh] overflow-y-auto border-b border-line bg-bg/95 backdrop-blur-xl">
          <ul className="mx-auto max-w-7xl space-y-1 px-5 py-4">
            {items.map((it) => (
              <li key={it.id}>
                {link(it)}
                {it.children.length > 0 && <ul className="mt-1 space-y-1 border-l border-line/60 ml-3">{it.children.map((c) => <li key={c.id}>{link(c, true)}</li>)}</ul>}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
