// A thin layer of dust continues across the document boundary. Both pages
// project the same points at t = 1, even when opened locally from disk.
const passage = (() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 350;
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:11';
  const ctx = layer.getContext('2d');
  let frame, width, height;

  function project(distance, speed, opacity) {
    if (!ctx || !opacity) return;
    if (!layer.isConnected) document.body.append(layer);
    if (width !== innerWidth || height !== innerHeight) {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      layer.width = Math.round(width * dpr);
      layer.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, width * dpr / 2, height * dpr / 2);
      ctx.lineCap = 'round';
    }
    ctx.clearRect(-width / 2, -height / 2, width, height);
    const size = Math.min(width, height);
    const count = Math.min(1600, Math.ceil(size * 1.8));
    for (let i = 1; i <= count; i++) {
      // Stagger depths independently of the golden-angle distribution.
      const z = (3 + Math.sin(i * 12.9898) * 43758.5453 % 1 - distance) % 1;
      const ray = i * 2.399963;
      const r = size * (.018 + (i * .414214 % 1) * .22) / (z + .025);
      const x = r * Math.cos(ray), y = r * Math.sin(ray);
      if (Math.abs(x) > width * .61 || Math.abs(y) > height * .61) continue;
      const glow = (i * .732051 % 1) ** 3;
      const tail = 1 / (1 + speed * (.006 + .035 * glow) / (z + .09));
      ctx.strokeStyle = i % 3 ? '#c3aeff' : '#fafaff';
      ctx.globalAlpha = opacity * (.16 + .84 * glow) * (1 - z);
      ctx.lineWidth = .55 + glow * 1.25;
      ctx.beginPath();
      ctx.moveTo(x * tail, y * tail);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  if (root.classList.contains('from-intro')) {
    function cleanup() {
      layer.remove();
      root.classList.remove('from-intro');
    }
    // A cached script can run after <body> opens but before the stylesheet is
    // ready. Wait for the document so the CSS reveal has a timeline to read.
    function arrive() {
      const reveal = document.getAnimations().find(a => a.animationName === 'reveal-home');
      if (!reveal || reduced.matches) return cleanup();
      const settle = reveal.effect.getTiming().duration;
      function finish() {
        const t = clamp(reveal.currentTime / settle);
        if (t >= 1 || reduced.matches || reveal.playState === 'idle' || reveal.playState === 'finished') return cleanup();
        project(1 + settle / duration * (2 * t - t * t), 1 - t, 1 - ease(t));
        frame = requestAnimationFrame(finish);
      }
      finish();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrive, { once: true });
    else requestAnimationFrame(arrive);
    return;
  }

  const main = document.querySelector('main');
  const enter = document.getElementById('enter');
  let started = null, bailout, leaving = false, progress = 0;
  function navigate() {
    if (leaving) return;
    leaving = true;
    clearTimeout(bailout);
    cancelAnimationFrame(frame);
    location.assign(enter.href + (reduced.matches ? '' : '#from-intro'));
  }
  function dive(now) {
    if (reduced.matches) return navigate();
    progress = clamp((now - started) / duration);
    const t = progress;
    main.style.setProperty('--veil', ease(clamp((t - .5) / .5)));
    project(t * t, t, ease(clamp((t - .24) / .4)));
    if (t < 1) frame = requestAnimationFrame(dive);
    else navigate();
  }
  enter.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || reduced.matches) return;
    event.preventDefault();
    if (started !== null) return;
    started = performance.now();
    main.classList.add('diving');
    main.inert = true;
    bailout = setTimeout(navigate, duration + 400);
    frame = requestAnimationFrame(dive);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted || started === null) return;
    cancelAnimationFrame(frame);
    clearTimeout(bailout);
    main.classList.remove('diving');
    main.style.removeProperty('--veil');
    main.inert = false;
    layer.remove();
    progress = 0;
    started = null;
    leaving = false;
  });
  return { get progress() { return progress; } };
})();
