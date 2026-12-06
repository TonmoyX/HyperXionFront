import 'server-only';
import type { Paged } from './types';

const BASE = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';
const DEFAULT_REVALIDATE = 300;
/** A slow or sleeping backend must never hang a page render (or a build) indefinitely. */
export const API_TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS ?? 10_000);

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
async function request<T>(path: string, tags: string[], revalidate = DEFAULT_REVALIDATE): Promise<Envelope<T>> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: 'application/json' },
    next: { tags, revalidate },
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  });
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
    throw new ApiError(res.status, code, message);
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

/** Returns null for 404 so pages can call notFound(). */
export async function apiGetOrNull<T>(path: string, tags: string[]): Promise<T | null> {
  try {
    return await apiGet<T>(path, tags);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Never let a secondary widget take down the page: log and fall back. */
export async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch (e) {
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
