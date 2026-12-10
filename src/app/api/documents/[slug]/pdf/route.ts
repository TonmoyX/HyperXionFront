import { apiGetOrNull } from '@/lib/api';
import type { DocumentDetail } from '@/lib/types';

/**
 * Same-origin copy of a document's PDF for the in-page reader. The storage bucket sends no CORS
 * headers, so the browser cannot fetch it directly. Only the file attached to a published
 * document is served; the URL never comes from the request.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = await apiGetOrNull<DocumentDetail>(`/documents/${encodeURIComponent(slug)}`, ['documents', `documents:${slug}`]);
  if (!doc?.file?.url) return new Response('Not found', { status: 404 });

  const upstream = await fetch(doc.file.url, { cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  if (!upstream.ok || !upstream.body) return new Response('File unavailable', { status: 502 });

  return new Response(upstream.body, {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'inline',
      ...(upstream.headers.get('content-length') && { 'content-length': upstream.headers.get('content-length')! }),
      'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
      'x-robots-tag': 'noindex',
    },
  });
}
