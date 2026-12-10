import 'server-only';
import { unstable_cache } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import type { Paged } from './types';

const BASE = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';
const DEFAULT_REVALIDATE = 300;
/** Long enough for a sleeping Render free instance to wake (~50 s), but never unbounded. */
export const API_TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS ?? 55_000);

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

interface Envelope<T> {
  data: T;
  meta: { requestId?: string; page?: number; limit?: number; total?: number; totalPages?: number };
}

/**
 * Server-side fetch against the backend API. Responses are cached by Next.js and tagged so the
 * backend can trigger on-demand revalidation when published content changes.
 */
const IS_BUILD = process.env.NEXT_PHASE === 'phase-production-build';

/**
 * During `next build` an unreachable or waking API must not fail the deploy. Opting the page into
 * request-time rendering lets the build finish; the page then renders (and caches its data) on
 * the first visit instead of being prerendered.
 */
async function deferIfBuilding(path: string, reason: string) {
  if (!IS_BUILD) return;
  console.warn(`[api] ${path}: ${reason} during build; this page will render on request instead.`);
  await connection();
}

async function request<T>(path: string, tags: string[], revalidate = DEFAULT_REVALIDATE): Promise<Envelope<T>> {
  const call = () =>
    fetch(`${BASE}${path}`, {
      headers: { accept: 'application/json' },
      next: { tags, revalidate },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
  let res: Response;
  try {
    res = await call();
    // A small free-tier API can buckle while the build fetches many pages at once: retry briefly.
    for (let attempt = 1; IS_BUILD && res.status >= 500 && attempt <= 3; attempt++) {
      await new Promise((r) => setTimeout(r, 1500 * attempt));
      res = await call();
    }
  } catch (e) {
    await deferIfBuilding(path, 'API unreachable');
    throw e;
  }
  if (res.status >= 500) await deferIfBuilding(path, `API answered ${res.status}`);
  if (!res.ok) {
    let code = 'ERROR';
    let message = res.statusText;
    try {
      const body = await res.json();
      code = body.error?.code ?? code;
      message = body.error?.message ?? message;
    } catch {
      /* non-JSON error */
    }
    // HTTP/2 responses carry no status text, so always say which call failed.
    throw new ApiError(res.status, code, `${message || 'Request failed'} (${res.status} ${path})`);
  }
  return res.json();
}

export async function apiGet<T>(path: string, tags: string[], revalidate?: number): Promise<T> {
  return (await request<T>(path, tags, revalidate)).data;
}

export async function apiList<T>(path: string, tags: string[], revalidate?: number): Promise<Paged<T>> {
  const r = await request<T[]>(path, tags, revalidate);
  return { items: r.data, page: r.meta.page ?? 1, limit: r.meta.limit ?? r.data.length, total: r.meta.total ?? r.data.length, totalPages: r.meta.totalPages ?? 1 };
}

async function getOrNull<T>(path: string, tags: string[]): Promise<T | null> {
  try {
    return await apiGet<T>(path, tags);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/**
 * Returns null for 404 so pages can call notFound(). Next.js only caches successful fetches, so a
 * missing record (e.g. an optional CMS page) would hit the API on every visit; the "not found"
 * answer is cached too, under the same tags, so publishing the record still refreshes it.
 */
export function apiGetOrNull<T>(path: string, tags: string[]): Promise<T | null> {
  if (IS_BUILD) return getOrNull<T>(path, tags);
  return unstable_cache(() => getOrNull<T>(path, tags), ['api-or-null', path], { tags, revalidate: DEFAULT_REVALIDATE })();
}

/** Never let a secondary widget take down the page: log and fall back. */
export async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch (e) {
    unstable_rethrow(e); // let Next.js control-flow errors (notFound, dynamic bail-out) through
    console.error('[api]', e instanceof Error ? e.message : e);
    return fallback;
  }
}

export const qs = (params: Record<string, string | number | boolean | undefined | null>) => {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, String(v));
  const s = u.toString();
  return s ? `?${s}` : '';
};
