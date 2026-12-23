/*
 * Drives the contour map in the home page backdrop (Terrain.astro) and the
 * About story's elevation readout (Journey.astro).
 *
 * No scroll listener: an IntersectionObserver picks the active story stop,
 * and each change sets one transform on the map (a compositor-only pan) and flips classes on the small towns layer, whose dots show only while
 * the story is on screen. The contours themselves
 * never change, so the big map layer is painted once and never again.
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const twoColumns = matchMedia('(min-width: 60rem)');
const map = document.querySelector<HTMLElement>('[data-terrain-map]');

if (map) {
  const towns = [...map.querySelectorAll<SVGGElement>('.town')];
  const townAt = (name: string) => {
    const t = towns.find((g) => g.dataset.town === name)!;
    return { x: Number(t.dataset.x), y: Number(t.dataset.y) };
  };
  const mapH = Number(map.dataset.height);
  const anchor = document.querySelector<HTMLElement>('[data-map-anchor]');

  // --- Framing: put the focus towns where the reader will see them. -------
  // Two columns: in the readout's column, centered in the space under the
  // card. One column: the story covers the screen, so just center.
  // Pan only, never zoom: a scaled map is re-rasterized at the new size,
  // and at retina resolution that layer is big enough for the browser to
  // keep evicting and re-rasterizing its tiles while the page scrolls.
  let focus: string[] = [];
  const frameFor = (names: string[]) => {
    const pts = names.map(townAt);
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

    const vw = innerWidth;
    const vh = innerHeight;
    const scale = map.offsetHeight / mapH; // px per map unit
    let fx = vw / 2;
    let fy = vh / 2;
    if (twoColumns.matches && anchor) {
      const col = anchor.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(anchor).top); // where it sticks
      const below = top + anchor.offsetHeight;
      fx = col.left + col.width / 2;
      fy = below + (vh - below) / 2;
    }
    // Keep the map covering the screen.
    const x = Math.min(0, Math.max(vw - map.offsetWidth, fx - cx * scale));
    const y = Math.min(0, Math.max(vh - map.offsetHeight, fy - cy * scale));
    return {
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
      labelSize: `${(13 / scale).toFixed(2)}px`, // ~13px on screen
    };
  };

  let hop = 0;
  const frame = (names: string[], instant = false) => {
    if (!instant && names.join() === focus.join()) return;
    focus = names;
    towns.forEach((t) => t.classList.toggle('is-focus', names.includes(t.dataset.town!)));
    const next = frameFor(names);
    map.style.setProperty('--label-size', next.labelSize);
    if (instant) {
      map.style.transition = 'none';
      map.style.transform = next.transform;
      map.getBoundingClientRect(); // commit before transitions resume
      map.style.transition = '';
      return;
    }
    if (reduced.matches) {
      // No travel: dip out, move, fade back in.
      clearTimeout(hop);
      map.classList.add('is-hopping');
      hop = window.setTimeout(() => {
        map.style.transform = next.transform;
        map.classList.remove('is-hopping');
      }, 360);
    } else {
      map.style.transform = next.transform;
    }
  };

  // --- Story stops: each one sets the readout and what the map frames. ----
  const readoutFt = document.querySelector<HTMLElement>('[data-readout-ft]');
  const readoutPlace = document.querySelector<HTMLElement>('[data-readout-place]');
  const stops = [...document.querySelectorAll<HTMLElement>('[data-stop]')];
  let shownFt = Number(readoutFt?.textContent?.replace(/\D/g, '') || 0);
  let countRaf = 0;
  const countTo = (ft: number) => {
    if (!readoutFt || ft === shownFt) return;
    cancelAnimationFrame(countRaf);
    const from = shownFt;
    const t0 = performance.now();
    const dur = reduced.matches ? 0 : 900;
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      shownFt = Math.round(from + (ft - from) * (1 - (1 - k) ** 3));
      readoutFt.textContent = shownFt.toLocaleString('en-US');
      if (k < 1) countRaf = requestAnimationFrame(step);
    };
    countRaf = requestAnimationFrame(step);
  };
  const activate = (stop: HTMLElement) => {
    stops.forEach((s) => s.classList.toggle('is-active', s === stop));
    frame((stop.dataset.focus ?? '').split(','));
    countTo(Number(stop.dataset.ft));
    if (readoutPlace) readoutPlace.textContent = stop.dataset.place ?? '';
  };
  // The active stop is the one crossing the middle band of the screen.
  const io = new IntersectionObserver(
    (entries) => { for (const e of entries) if (e.isIntersecting) activate(e.target as HTMLElement); },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  stops.forEach((s) => io.observe(s));

  // Town dots show only while the story is on screen: while the section
  // crosses the same middle band, so they arrive with its first stop and
  // leave once the reader scrolls past either end of it.
  const story = stops[0]?.closest('section');
  if (story) {
    new IntersectionObserver(
      ([e]) => towns.forEach((t) => t.classList.toggle('is-on', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' },
    ).observe(story);
  }

  frame(stops[0]?.dataset.focus?.split(',') ?? ['Nashville'], true);
  let resizeTimer = 0;
  const reframe = () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => frame(focus, true), 150);
  };
  addEventListener('resize', reframe);
  twoColumns.addEventListener('change', reframe);
}
