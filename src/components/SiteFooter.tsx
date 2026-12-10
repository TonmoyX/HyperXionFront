import Link from 'next/link';
import type { NavItem, SiteSettings } from '@/lib/types';
import { Logo } from './SiteHeader';

export function SiteFooter({ nav, header, settings }: { nav: NavItem[]; header: NavItem[]; settings: SiteSettings }) {
  const name = settings['site.identity']?.siteName ?? 'HyperXion';
  const tagline = settings['site.identity']?.tagline;
  const footer = settings['site.footer'];
  const contact = settings['site.contact'];
  const social = settings['site.social']?.links ?? [];
  // Footer groups (a footer item with children) become columns — managed in the Navigation Manager.
  // Without a group, fall back to the main header links (top level only, a short list).
  const groups = nav.filter((n) => n.children.length);
  const columns = groups.length ? groups : [{ id: 'explore', label: 'Explore', href: '/explore', isExternal: false, children: header.filter((h) => h.href !== '/about').slice(0, 5) }];
  const links = nav.filter((n) => !n.children.length);
  return (
    <footer className="cv-auto mt-10 border-t border-line/60 bg-surface/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo name={name} />
          {tagline && <p className="mt-3 text-sm text-muted">{tagline}</p>}
          {footer?.text && <p className="mt-4 max-w-md text-sm text-muted">{footer.text}</p>}
        </div>
        {columns.map((col) => (
          <div key={col.id}>
            <h2 className="text-sm font-semibold text-fg">{col.label}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {col.children.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} className="text-muted hover:text-fg">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="text-sm font-semibold text-fg">Company</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {links.map((n) => (
              <li key={n.id}>
                <Link href={n.href} className="text-muted hover:text-fg">
                  {n.label}
                </Link>
              </li>
            ))}
            {contact?.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="text-muted hover:text-fg">
                  {contact.email}
                </a>
              </li>
            )}
            {social.map((s) => (
              <li key={s.href}>
                <a href={s.href} rel="noopener noreferrer" target="_blank" className="text-muted hover:text-fg">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line/50 py-4 text-center text-xs text-muted">{footer?.copyright ?? `© ${name}`}</div>
    </footer>
  );
}
