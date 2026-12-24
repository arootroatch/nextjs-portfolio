/*
 * A page backdrop marked data-pointer-glow follows the pointer: its glow is
 * centered at --page-glow-x / --page-glow-y (registered in global.css, so CSS
 * eases them), set here as the pointer's place in the window. It drifts home
 * when the pointer leaves the window. Only for a mouse, and not when the
 * visitor prefers less motion. Used by the blog's PointerGlow and the home
 * page's terrain tint.
 */
import { canFollow } from './can-follow';

const glows = document.querySelectorAll<HTMLElement>('[data-pointer-glow]');
let frame = 0;

if (glows.length) {
  addEventListener('pointermove', (event) => {
    if (!canFollow.matches || frame || event.pointerType !== 'mouse') return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const x = `${(event.clientX / innerWidth) * 100}%`;
      const y = `${(event.clientY / innerHeight) * 100}%`;
      for (const glow of glows) {
        glow.style.setProperty('--page-glow-x', x);
        glow.style.setProperty('--page-glow-y', y);
      }
    });
  }, {passive: true});

  document.documentElement.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const glow of glows) {
      glow.style.removeProperty('--page-glow-x');
      glow.style.removeProperty('--page-glow-y');
    }
  });
}
