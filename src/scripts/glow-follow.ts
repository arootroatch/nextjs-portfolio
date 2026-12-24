/*
 * The glow inside a raised card marked data-glow-follow shows only while the
 * pointer is over the card: it fades in under the pointer, follows it, and
 * fades out where the pointer leaves. Only for a mouse or trackpad, and not
 * when the visitor prefers less motion; otherwise the glow rests in its
 * corner. Its position and strength are registered custom properties
 * (global.css), so CSS eases them; this only reports where the pointer is.
 */
import { canFollow } from './can-follow';

for (const card of document.querySelectorAll<HTMLElement>('[data-glow-follow]')) {
  let frame = 0;
  card.addEventListener('pointermove', (event) => {
    if (!canFollow.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--glow-x', `${((event.clientX - box.left) / box.width) * 100}%`);
      card.style.setProperty('--glow-y', `${((event.clientY - box.top) / box.height) * 100}%`);
      card.style.setProperty('--glow-strength', '100%');
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    // Fades out where the pointer left, rather than drifting back.
    card.style.removeProperty('--glow-strength');
  });
}
