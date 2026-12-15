/*
 * Drives the home page backdrop (Terrain.astro) and the About story
 * (Journey.astro).
 *
 * Cost model: one passive scroll listener, coalesced to one rAF, that only
 * writes two opacities while the hero is on screen. Everything else is
 * event-driven: an IntersectionObserver picks the active story stop, which
 * flips classes (CSS transitions draw contour levels) and sets one
 * transform on the map (compositor-only pan). Nothing runs per frame once
 * the visitor is past the hero.
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

const terrain = document.querySelector<HTMLElement>('[data-terrain]');
const photo = terrain?.querySelector<HTMLElement>('.terrain-photo');
const tint = terrain?.querySelector<HTMLElement>('.terrain-tint');
const map = terrain?.querySelector<SVGSVGElement>('[data-terrain-map]');
// The hero's photo caption belongs to the photo, so it fades with it.
const heroWindow = document.querySelector<HTMLElement>('.hero-window');

if (terrain && photo && tint && map) {
  const contours = [...map.querySelectorAll<SVGPathElement>('.contour')];
  const towns = [...map.querySelectorAll<SVGGElement>('.town')];
  const townAt = (name: string) => {
    const t = towns.find((g) => g.dataset.town === name)!;
    return { x: Number(t.dataset.x), y: Number(t.dataset.y) };
  };
  const start = townAt('Nashville');
  const end = townAt('Crossville');
  const mapW = Number(map.dataset.width);
  const mapH = Number(map.dataset.height);
  const mapOpacity = () => (root.dataset.theme === 'light' ? 0.42 : 0.36);

  // --- Contour levels: draw every level at or below `ft`. -----------------
  let drawnTo = 0;
  const drawTo = (ft: number) => {
    if (ft === drawnTo) return;
    drawnTo = ft;
    // Stagger rising levels so the climb reads as successive lines.
    let i = 0;
    for (const c of contours) {
      const on = Number(c.dataset.ft) <= ft;
      if (on && !c.classList.contains('is-on')) {
        c.style.transitionDelay = reduced.matches ? '0s' : `${i++ * 0.12}s`;
      }
      c.classList.toggle('is-on', on);
    }
    for (const t of towns) t.classList.toggle('is-on', Number(t.dataset.ft) <= ft + 60);
  };

  // --- Pan: put a point on the route under the middle of the screen. ------
  let route = -1;
  const transformFor = (r: number) => {
    const scale = map.getBoundingClientRect().height / mapH;
    const w = mapW * scale;
    const h = mapH * scale;
    const cx = start.x + (end.x - start.x) * r;
    const cy = start.y + (end.y - start.y) * r;
    const vw = innerWidth;
    const vh = innerHeight;
    // Wide screens keep the point left of center so the story text (on the
    // right) doesn't cover it; phones center it.
    const anchor = vw >= 900 ? 0.34 : 0.5;
    const x = Math.min(0, Math.max(vw - w, vw * anchor - cx * scale));
    const y = Math.min(0, Math.max(vh - h, vh * 0.5 - cy * scale));
    return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  let fadeTimer = 0;
  const panTo = (r: number, instant = false) => {
    if (r === route && !instant) return;
    route = r;
    const next = transformFor(r);
    if (instant) {
      map.style.transition = 'none';
      map.style.transform = next;
      return;
    }
    if (reduced.matches) {
      // No travel: dip out, move, fade back in.
      clearTimeout(fadeTimer);
      map.style.transition = 'opacity 0.35s ease';
      map.style.opacity = '0';
      fadeTimer = window.setTimeout(() => {
        map.style.transform = next;
        map.style.opacity = String(mapOpacity() * shown);
      }, 360);
    } else {
      map.style.transition = 'transform 1.8s cubic-bezier(0.65, 0, 0.35, 1), opacity 0.6s ease';
      map.style.transform = next;
    }
  };

  // --- Hero fade: photo out, tint and map in. -----------------------------
  let shown = 0;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const p = Math.min(1, Math.max(0, scrollY / (innerHeight * 0.75)));
      if (p === shown && p === 1) return;
      shown = p;
      photo.style.opacity = String(1 - p);
      if (heroWindow) heroWindow.style.opacity = String(1 - p);
      tint.style.opacity = String(Math.min(1, p * 1.6));
      if (!fadeTimer || !reduced.matches) map.style.opacity = String(mapOpacity() * p);
      // Leaving the hero: the basin around Nashville sketches itself in.
      if (p > 0.5 && drawnTo < 700) drawTo(700);
    });
  };

  // --- Story stops: each one sets elevation and route position. -----------
  const readoutFt = document.querySelector<HTMLElement>('[data-readout-ft]');
  const readoutPlace = document.querySelector<HTMLElement>('[data-readout-place]');
  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
  let shownFt = Number(readoutFt?.textContent?.replace(/\D/g, '') || 0);
  let countRaf = 0;
  const countTo = (ft: number) => {
    if (!readoutFt) return;
    cancelAnimationFrame(countRaf);
    const from = shownFt;
    const t0 = performance.now();
    const dur = reduced.matches ? 0 : 900;
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const eased = 1 - (1 - k) ** 3;
      shownFt = Math.round(from + (ft - from) * eased);
      readoutFt.textContent = shownFt.toLocaleString('en-US');
      if (k < 1) countRaf = requestAnimationFrame(step);
    };
    countRaf = requestAnimationFrame(step);
  };
  const activate = (stop: HTMLElement) => {
    const ft = Number(stop.dataset.ft);
    stops.forEach((s) => s.classList.toggle('is-active', s === stop));
    drawTo(Math.max(700, Math.ceil(ft / 100) * 100 + 300));
    panTo(Number(stop.dataset.route));
    countTo(ft);
    if (readoutPlace) readoutPlace.textContent = stop.dataset.place ?? '';
  };
  if (stops.length) {
    const io = new IntersectionObserver(
      (entries) => {
        // The active stop is the one crossing the middle band of the screen.
        for (const e of entries) if (e.isIntersecting) activate(e.target as HTMLElement);
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    stops.forEach((s) => io.observe(s));
    // Past the end of the story: the whole plateau stays drawn.
    const after = document.querySelector('[data-journey-end]');
    if (after) {
      new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) drawTo(2000);
      }).observe(after);
    }
  }

  panTo(0, true);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => panTo(Math.max(route, 0), true), 150);
  });
  // Theme switch changes the map's target opacity.
  new MutationObserver(() => (map.style.opacity = String(mapOpacity() * shown))).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}
