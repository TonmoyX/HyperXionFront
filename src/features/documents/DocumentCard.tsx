import Link from 'next/link';
import type { DocumentCard as Doc } from '@/lib/types';
import { DIFFICULTY_LABEL, fileSize } from '@/lib/format';
import { MediaImage } from '@/components/MediaImage';
import { Badge } from '@/components/ui';

/** PDF card: shows a document "cover" (uploaded image or a styled placeholder). */
export function DocumentCard({ doc }: { doc: Doc }) {
  return (
    <Link href={`/rocket-science/${doc.slug}`} className="group flex overflow-hidden rounded-2xl border border-line/70 bg-surface/70 transition hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_10px_40px_-18px_rgb(56_189_248/0.6)]">
      <div className="relative w-28 shrink-0 overflow-hidden bg-gradient-to-br from-sky-500/25 via-indigo-500/20 to-surface sm:w-32">
        {doc.coverImage ? (
          <MediaImage media={doc.coverImage} sizes="128px" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full flex-col justify-between p-3">
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-sky-200/80">HyperXion</span>
            <span className="line-clamp-4 font-display text-xs font-semibold leading-snug text-fg/90">{doc.title}</span>
            <span className="inline-flex w-fit rounded bg-red-500/80 px-1.5 py-0.5 text-[10px] font-bold text-white">PDF</span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-2">
          {doc.topic && <Badge color="indigo">{doc.topic}</Badge>}
          <Badge color={doc.level === 'beginner' ? 'green' : doc.level === 'intermediate' ? 'amber' : 'red'}>{DIFFICULTY_LABEL[doc.level]}</Badge>
        </div>
        <h3 className="mt-2 font-display text-base font-semibold leading-snug text-fg group-hover:text-accent">{doc.title}</h3>
        {doc.summary && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{doc.summary}</p>}
        <p className="mt-auto pt-3 text-xs text-muted">
          {[doc.authors, fileSize(doc.file?.byteSize), `${doc.downloadCount} download${doc.downloadCount === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
        </p>
      </div>
    </Link>
  );
}
