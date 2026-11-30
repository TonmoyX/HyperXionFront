/**
 * Minimal client-safe markdown for quiz text: escapes all HTML first, then applies
 * **bold**, *italic*, `code` and line breaks. Never produces links or raw HTML.
 */
export function inlineMarkdown(src: string | null | undefined): string {
  if (!src) return '';
  const esc = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  return esc
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
    .replace(/\n{2,}/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');
}
