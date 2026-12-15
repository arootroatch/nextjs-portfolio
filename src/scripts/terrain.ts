/*
 * Drives the contour map in the home page backdrop (Terrain.astro) and the
 * About story's elevation readout (Journey.astro).
 *
 * No scroll listener: the opening scene announces its stage (hero:stage),
 * an IntersectionObserver picks the active story stop, and each change
 * flips classes (CSS transitions draw contour levels) or sets one
 * transform on the map (a compositor-only pan).
 */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const map = document.querySelector<SVGSVGElement>('[data-terrain-map]');

if (map) {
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

  // --- Contour levels: draw every level at or below `ft`. -----------------
  let drawnTo = 0;
  const drawTo = (ft: number) => {
    if (ft <= drawnTo) return;
    drawnTo = ft;
    // Stagger rising levels so the climb reads as successive lines.
    let i = 0;
    for (const c of contours) {
      if (Number(c.dataset.ft) > ft || c.classList.contains('is-on')) continue;
      c.style.transitionDelay = reduced.matches ? '0s' : `${i++ * 0.12}s`;
      c.classList.add('is-on');
    }
    showTowns();
  };
  // Town markers belong to the About story: hidden until it begins, then
  // each appears once the climb reaches it.
  let storyStarted = false;
  const showTowns = () => {
    for (const t of towns) t.classList.toggle('is-on', storyStarted && Number(t.dataset.ft) <= drawnTo + 60);
  };

  // --- Pan: put a point on the route under the story's side of the screen.
  let route = -1;
  const transformFor = (r: number) => {
    const scale = map.getBoundingClientRect().height / mapH;
    const w = mapW * scale;
    const h = mapH * scale;
    const cx = start.x + (end.x - start.x) * r;
    const cy = start.y + (end.y - start.y) * r;
    const vw = innerWidth;
    const vh = innerHeight;
    // Wide screens keep the point left of center, beside the story text.
    const anchor = vw >= 900 ? 0.34 : 0.5;
    const x = Math.min(0, Math.max(vw - w, vw * anchor - cx * scale));
    const y = Math.min(0, Math.max(vh - h, vh * 0.5 - cy * scale));
    return `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  let hop = 0;
  const panTo = (r: number, instant = false) => {
    if (r === route && !instant) return;
    route = r;
    const next = transformFor(r);
    if (instant) {
      map.style.transition = 'none';
      map.style.transform = next;
      map.getBoundingClientRect(); // commit before transitions resume
      map.style.transition = '';
      return;
    }
    if (reduced.matches) {
      // No travel: dip out, move, fade back in.
      clearTimeout(hop);
      map.classList.add('is-hopping');
      hop = window.setTimeout(() => {
        map.style.transform = next;
        map.classList.remove('is-hopping');
      }, 360);
    } else {
      map.style.transform = next;
    }
  };

  // --- Opening scene: once the photo has fallen away, sketch the basin. ---
  // Waits for the opening transition to finish: redrawing contour strokes
  // repaints the whole map layer, which would compete with the caption toss.
  let basin = 0;
  const onStage = (stage: string | undefined) => {
    clearTimeout(basin);
    if (stage === 'pitch') basin = window.setTimeout(() => drawTo(700), 1300);
  };
  document.addEventListener('hero:stage', (e) => onStage((e as CustomEvent<string>).detail));
  onStage(document.documentElement.dataset.hero);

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
      shownFt = Math.round(from + (ft - from) * (1 - (1 - k) ** 3));
      readoutFt.textContent = shownFt.toLocaleString('en-US');
      if (k < 1) countRaf = requestAnimationFrame(step);
    };
    countRaf = requestAnimationFrame(step);
  };
  const activate = (stop: HTMLElement) => {
    const ft = Number(stop.dataset.ft);
    stops.forEach((s) => s.classList.toggle('is-active', s === stop));
    storyStarted = true;
    showTowns();
    drawTo(Math.max(700, Math.ceil(ft / 100) * 100 + 300));
    panTo(Number(stop.dataset.route));
    countTo(ft);
    if (readoutPlace) readoutPlace.textContent = stop.dataset.place ?? '';
  };
  // The active stop is the one crossing the middle band of the screen.
  const io = new IntersectionObserver(
    (entries) => { for (const e of entries) if (e.isIntersecting) activate(e.target as HTMLElement); },
    { rootMargin: '-45% 0px -45% 0px' },
  );
  stops.forEach((s) => io.observe(s));
  // Past the end of the story, the whole plateau stays drawn.
  const after = document.querySelector('[data-journey-end]');
  if (after) {
    new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) drawTo(2000);
    }).observe(after);
  }

  panTo(0, true);
  let resizeTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => panTo(Math.max(route, 0), true), 150);
  });
}
