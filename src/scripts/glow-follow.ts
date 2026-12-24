/*
 * The glow inside a raised card marked data-glow-follow shows only while the
 * pointer is over the card: it fades in under the pointer, follows it, and
 * fades out where the pointer leaves. Only for a mouse or trackpad, and not
 * when the visitor prefers less motion; otherwise the glow rests in its
 * corner. Its position and strength are registered custom properties
 * (global.css), so CSS eases them; this only reports where the pointer is.
 *
 * Scrolling moves cards under a pointer that stays still (and the
 * testimonial deck swaps cards in place), with no pointer events to say so.
 * So on scroll the card under the last known pointer position takes the
 * glow, and whichever card had it lets it go.
 */
import { canFollow } from './can-follow';

let active: HTMLElement | null = null; // the card showing the glow
let pointer: { x: number; y: number } | null = null;
let frame = 0;

const show = (card: HTMLElement, x: number, y: number) => {
  if (active && active !== card) hide(active);
  active = card;
  const box = card.getBoundingClientRect();
  card.style.setProperty('--glow-x', `${((x - box.left) / box.width) * 100}%`);
  card.style.setProperty('--glow-y', `${((y - box.top) / box.height) * 100}%`);
  card.style.setProperty('--glow-strength', '100%');
};

// Fades out where the pointer left, rather than drifting back.
const hide = (card: HTMLElement) => {
  card.style.removeProperty('--glow-strength');
  if (active === card) active = null;
};

const cardAt = (x: number, y: number) =>
  document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-glow-follow]') ?? null;

const follow = () => {
  frame = 0;
  if (!pointer) return;
  const card = cardAt(pointer.x, pointer.y);
  if (card) show(card, pointer.x, pointer.y);
  else if (active) hide(active);
};
const request = () => {
  if (canFollow.matches && !frame) frame = requestAnimationFrame(follow);
};

document.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return;
  pointer = { x: event.clientX, y: event.clientY };
  request();
}, { passive: true });

document.documentElement.addEventListener('pointerleave', () => {
  pointer = null;
  cancelAnimationFrame(frame);
  frame = 0;
  if (active) hide(active);
});

addEventListener('scroll', request, { passive: true });
