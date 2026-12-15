// Minimal inline formatting for hand-written copy: escapes HTML, then turns
// *phrase* into <em>phrase</em>. Deliberately tiny; anything richer belongs
// in Markdown content.
export function inline(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}
