/*
 * The page glow follows the pointer: this sets its center, --page-glow-x /
 * --page-glow-y, on the root as the pointer's place in the window, and
 * global.css eases it and draws it (the home backdrop, the blog's
 * PointerGlow, and every raised card). It drifts home when the pointer
 * leaves the window. Only for a mouse, and not when the visitor prefers
 * less motion.
 */
const canFollow = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const root = document.documentElement;
let frame = 0;

addEventListener('pointermove', (event) => {
  if (!canFollow.matches || frame || event.pointerType !== 'mouse') return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    root.style.setProperty('--page-glow-x', `${(event.clientX / innerWidth) * 100}%`);
    root.style.setProperty('--page-glow-y', `${(event.clientY / innerHeight) * 100}%`);
  });
}, {passive: true});

root.addEventListener('pointerleave', () => {
  cancelAnimationFrame(frame);
  frame = 0;
  root.style.removeProperty('--page-glow-x');
  root.style.removeProperty('--page-glow-y');
});
