import 'server-only';
import { API_TIMEOUT_MS } from './api';

const BASE = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';
let paths: Promise<string[]> | null = null;

/** Every public path the backend knows about (the same list the sitemap uses), fetched once per build. */
function publicPaths(): Promise<string[]> {
  paths ??= fetch(`${BASE}/seo/sitemap`, { signal: AbortSignal.timeout(API_TIMEOUT_MS), cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : { data: [] }))
    .then((b: { data?: { path: string }[] }) => (b.data ?? []).map((e) => e.path))
    .catch(() => []);
  return paths;
}

/**
 * Slugs to prerender at build time for a route like `/celestial-bodies/[slug]`, so detail pages
 * are ready before anyone opens them and survive restarts of the server. If the API is unreachable
 * this returns [] and pages render on first visit instead (still cached afterwards).
 */
export async function slugParams(prefix: string, suffix = ''): Promise<{ slug: string }[]> {
  const re = new RegExp(`^${prefix.replace(/[/-]/g, '\\$&')}/([^/]+)${suffix.replace(/[/-]/g, '\\$&')}$`);
  const slugs = new Set<string>();
  for (const p of await publicPaths()) {
    const m = re.exec(p);
    if (m) slugs.add(decodeURIComponent(m[1]));
  }
  return [...slugs].map((slug) => ({ slug }));
}
