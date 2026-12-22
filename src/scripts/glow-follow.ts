/*
 * The glow inside a raised card marked data-glow-follow follows the pointer
 * across it, and drifts back to its resting spot when the pointer leaves.
 * Only for a mouse or trackpad, and not when the visitor prefers less motion.
 * The glow's position is two registered custom properties (global.css), so
 * CSS eases it; this only reports where the pointer is.
 */
const canFollow = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

for (const card of document.querySelectorAll<HTMLElement>('[data-glow-follow]')) {
  let frame = 0;
  card.addEventListener('pointermove', (event) => {
    if (!canFollow.matches || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--glow-x', `${((event.clientX - box.left) / box.width) * 100}%`);
      card.style.setProperty('--glow-y', `${((event.clientY - box.top) / box.height) * 100}%`);
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    card.style.removeProperty('--glow-x');
    card.style.removeProperty('--glow-y');
  });
}
