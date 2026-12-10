'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';

type Status = 'loading' | 'ready' | 'error';

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2;

/**
 * Read-only PDF reader drawn onto canvases with PDF.js, styled to match the site.
 * There is no download or print control; the right-click menu is disabled on the pages and
 * printing the page leaves the reader out. Pages are drawn only when they come near the viewport.
 */
export function PdfReader({ src, title }: { src: string; title: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [progress, setProgress] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [current, setCurrent] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [width, setWidth] = useState(0);
  const [aspect, setAspect] = useState(1.414);
  const [fullscreen, setFullscreen] = useState(false);
  const [readPct, setReadPct] = useState(0);

  // Load the document once.
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    let destroyTask: (() => Promise<void>) | null = null;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
        const task = pdfjs.getDocument({ url: src });
        destroyTask = () => task.destroy();
        task.onProgress = ({ loaded: l, total }: { loaded: number; total: number }) => total && setProgress(Math.min(100, Math.round((l / total) * 100)));
        loaded = await task.promise;
        if (cancelled) return void task.destroy();
        const first = await loaded.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        setAspect(vp.height / vp.width);
        setPageCount(loaded.numPages);
        setDoc(loaded);
        setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
      void destroyTask?.();
    };
  }, [src]);

  // Track the available width so pages fit the column.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el || !pageCount) return;
    const max = el.scrollHeight - el.clientHeight;
    setReadPct(max > 0 ? Math.round((el.scrollTop / max) * 100) : 100);
    const pages = el.querySelectorAll<HTMLElement>('[data-page]');
    const mid = el.scrollTop + el.clientHeight / 3;
    let n = 1;
    pages.forEach((p) => {
      if (p.offsetTop <= mid) n = Number(p.dataset.page);
    });
    setCurrent(n);
  }, [pageCount]);

  const goTo = (n: number) => {
    const target = scrollRef.current?.querySelector<HTMLElement>(`[data-page="${Math.min(Math.max(n, 1), pageCount)}"]`);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen?.();
  };

  const pageWidth = Math.max(0, Math.round((width - 32) * zoom));

  return (
    <div
      ref={frameRef}
      className="pdf-reader group/reader relative overflow-hidden rounded-3xl border border-line/70 bg-gradient-to-b from-elevated/90 via-surface to-bg shadow-[0_30px_80px_-40px_rgb(56_189_248/0.45)] ring-1 ring-inset ring-white/5"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Toolbar: navigation and zoom only — no download or print. */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-line/60 bg-bg/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/30 to-accent-2/30 ring-1 ring-accent/30">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21.5v-16ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" stroke="currentColor" strokeWidth="1.6" className="text-sky-200" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Reading mode</p>
            <p className="truncate text-sm font-medium text-fg">{title}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <ToolButton label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)}>
            <path d="M12.5 15 7.5 10l5-5" />
          </ToolButton>
          <span className="min-w-[5.5rem] rounded-lg border border-line/70 bg-surface/80 px-2.5 py-1.5 text-center text-xs font-medium tabular-nums text-fg" aria-live="polite">
            {pageCount ? `${current} / ${pageCount}` : '– / –'}
          </span>
          <ToolButton label="Next page" disabled={!pageCount || current >= pageCount} onClick={() => goTo(current + 1)}>
            <path d="m7.5 15 5-5-5-5" />
          </ToolButton>
          <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
          <ToolButton label="Zoom out" disabled={zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.2).toFixed(1)))}>
            <path d="M5 10h10" />
          </ToolButton>
          <button type="button" onClick={() => setZoom(1)} className="hidden min-w-[3.25rem] rounded-lg px-1.5 py-1.5 text-xs font-medium tabular-nums text-muted hover:text-fg sm:block" title="Fit to width">
            {Math.round(zoom * 100)}%
          </button>
          <ToolButton label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.2).toFixed(1)))}>
            <path d="M5 10h10M10 5v10" />
          </ToolButton>
          <ToolButton label={fullscreen ? 'Exit full screen' : 'Full screen'} onClick={toggleFullscreen}>
            {fullscreen ? <path d="M8 3v5H3M12 3v5h5M8 17v-5H3M12 17v-5h5" /> : <path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" />}
          </ToolButton>
        </div>
        {/* Reading progress */}
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-line/40">
          <div className="h-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-200" style={{ width: `${readPct}%` }} />
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className={`overflow-auto overscroll-contain px-4 py-6 ${fullscreen ? 'h-[calc(100vh-4.25rem)]' : 'h-[78vh] min-h-[520px]'}`}
        style={{ WebkitUserSelect: 'none', userSelect: 'none' }}
      >
        {status === 'loading' && (
          <div className="mx-auto flex h-full max-w-sm flex-col items-center justify-center gap-4 text-center">
            <div className="relative h-14 w-14">
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-line border-t-accent" />
              <span className="absolute inset-3 rounded-full bg-gradient-to-br from-accent/40 to-accent-2/40" />
            </div>
            <p className="text-sm text-muted">Opening the document{progress ? ` · ${progress}%` : '…'}</p>
          </div>
        )}
        {status === 'error' && (
          <div className="mx-auto flex h-full max-w-sm flex-col items-center justify-center gap-3 text-center">
            <p className="font-display text-lg font-semibold text-fg">The reader couldn’t open this document</p>
            <p className="text-sm text-muted">Check your connection and refresh the page to try again.</p>
          </div>
        )}
        {status === 'ready' && doc && pageWidth > 0 && (
          <div className="mx-auto flex flex-col items-center gap-6" style={{ width: pageWidth }}>
            {Array.from({ length: pageCount }, (_, i) => (
              <PdfPage key={i} doc={doc} number={i + 1} width={pageWidth} aspect={aspect} root={scrollRef} />
            ))}
            <p className="pb-2 text-xs uppercase tracking-[0.22em] text-muted">End of document</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ToolButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-fg disabled:pointer-events-none disabled:opacity-35"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

/** One page: reserves its space immediately, draws only once it is near the visible area. */
function PdfPage({ doc, number, width, aspect, root }: { doc: PDFDocumentProxy; number: number; width: number; aspect: number; root: React.RefObject<HTMLDivElement | null> }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const [height, setHeight] = useState(Math.round(width * aspect));

  useEffect(() => {
    const el = holderRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { root: root.current, rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const page = await doc.getPage(number);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      // Sharp on high-DPI screens, but capped so low-end phones don't allocate huge canvases.
      const dpr = Math.min(window.devicePixelRatio || 1, document.documentElement.classList.contains('lite') ? 1.5 : 2);
      const viewport = page.getViewport({ scale: (width / base.width) * dpr });
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      setHeight(Math.round(viewport.height / dpr));
      task = page.render({ canvas, viewport });
      try {
        await task.promise;
        if (!cancelled) setDrawn(true);
      } catch {
        /* cancelled by a newer render */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [near, doc, number, width]);

  return (
    <div ref={holderRef} data-page={number} className="relative w-full scroll-mt-4">
      <div className="relative overflow-hidden rounded-xl bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] ring-1 ring-black/10" style={{ height }}>
        {!drawn && <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-slate-100 to-slate-200" />}
        <canvas ref={canvasRef} className="relative block h-full w-full" aria-label={`Page ${number}`} role="img" draggable={false} />
      </div>
      <span className="absolute -bottom-5 right-1 text-[11px] tabular-nums text-muted">{number}</span>
    </div>
  );
}
