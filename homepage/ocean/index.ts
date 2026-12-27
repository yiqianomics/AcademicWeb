import { AsciiRenderer } from './renderer';
import { World, type SharkSpec } from './world';

// One quiet, non-interactive ocean behind every section of the profile.
export function mountOcean(canvas: HTMLCanvasElement) {
  if (!canvas.getContext('2d')) return;
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce), print');
  const renderer = new AsciiRenderer(canvas);
  renderer.setFontFamily(getComputedStyle(canvas).fontFamily);

  let water: World | undefined;
  let visible = false;
  let frame = 0;
  let last = 0;
  let width = 0, height = 0, density = 0;
  const step = 1 / 60;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (!water || now - last < 1000 / 30 - 1) return;
    // Move at half speed, with a bounded catch-up after a slow frame.
    const count = Math.min(3, Math.max(1, Math.round((now - last) * .03)));
    last = now;
    for (let i = 0; i < count; i++) water.step(step);
    renderer.render(water, count * step);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden || !water) return;
    renderer.render(water, step);
    if (still.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    if (!w || !h || (w === width && h === height && dpr === density)) return;
    // The mobile address bar changes the viewport height while scrolling.
    // Preserve the simulation unless the width or orientation changed.
    const preserve = w === width && (w > h) === (width > height);
    width = w; height = h; density = dpr;
    renderer.resize(w, h, dpr);
    if (water && preserve) {
      water.resize(w, h, renderer.cellWidth, renderer.cellHeight);
      sync();
      return;
    }
    const cast: SharkSpec[] = [
      {kind: 'whale', size: 1},
      {kind: 'classic', size: .71}
    ];
    if (w >= 768) {
      cast.push({kind: 'mako', size: .87, edge: -1}, {kind: 'zebra', size: 1, edge: 1});
    }
    water = new World(cast, undefined, false, true);
    water.resize(w, h, renderer.cellWidth, renderer.cellHeight);
    // Give the initial silhouettes a gentle bend, including the still frame.
    for (let i = 0; i < 22; i++) water.step(step);
    sync();
  }

  function recolor() {
    renderer.setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
    sync();
  }
  new MutationObserver(recolor).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  still.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  recolor();
  resize();
}
