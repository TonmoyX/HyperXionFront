import { renderMarkdown } from '@/lib/markdown';

/** Renders sanitized markdown. HTML is sanitized server-side in renderMarkdown(). */
export function Markdown({ source, className = '' }: { source: string | null | undefined; className?: string }) {
  const html = renderMarkdown(source);
  if (!html) return null;
  return <div className={`prose-hx ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
