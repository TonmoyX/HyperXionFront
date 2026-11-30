import { revalidateTag } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * On-demand revalidation endpoint called by the backend after published content changes.
 * Requires the shared REVALIDATE_SECRET; draft edits never reach here.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = req.headers.get('x-revalidate-secret') ?? '';
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) {
    return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Invalid revalidation secret.' } }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === 'string' && /^[\w:.-]{1,160}$/.test(t)).slice(0, 50) : [];
  for (const t of tags) revalidateTag(t);
  return NextResponse.json({ data: { revalidated: tags } });
}
