// Horizontal scan-line effect adapted from FuzzyText by React Bits.
// https://reactbits.dev/text-animations/fuzzy-text
(() => {
  const main = document.querySelector('main');
  const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  if (!main || !CSS.supports('-webkit-text-fill-color', 'transparent')) return;

  const items = [];
  for (const node of main.querySelectorAll('.fuzzy')) {
    const source = document.createElement('canvas').getContext('2d');
    const output = document.createElement('canvas').getContext('2d');
    if (!source || !output) continue;
    const canvas = output.canvas;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    node.append(canvas);
    const item = {node, source, output, canvas, hover: false};
    node.addEventListener('pointermove', e => {
      item.hover = e.pointerType !== 'touch' && e.offsetX <= item.width;
    });
    node.addEventListener('pointerleave', () => { item.hover = false; });
    items.push(item);
  }
  if (!items.length) return;

  // Keep the real text in the layout. Match its line box and tracking at each size.
  function prepare(item) {
    const {node, source, canvas} = item;
    const style = getComputedStyle(node);
    const range = document.createRange();
    range.selectNodeContents(node.firstChild);
    const lines = range.getClientRects();
    if (lines.length !== 1 || !lines[0].width) return false;
    const box = lines[0], parent = node.getBoundingClientRect();
    const size = parseFloat(style.fontSize);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pad = 8;
    const text = node.textContent.trim();
    item.width = box.width;
    item.size = size;
    item.ratio = ratio;
    canvas.width = source.canvas.width = Math.ceil((box.width + pad * 2) * ratio);
    canvas.height = source.canvas.height = Math.ceil((box.height + 6) * ratio);
    canvas.style.width = canvas.width / ratio + 'px';
    canvas.style.height = canvas.height / ratio + 'px';
    canvas.style.left = box.left - parent.left - pad + 'px';
    canvas.style.top = box.top - parent.top - 3 + 'px';
    source.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    source.letterSpacing = style.letterSpacing;
    source.wordSpacing = style.wordSpacing;
    source.fillStyle = style.color;
    const m = source.measureText(text);
    const ascent = m.fontBoundingBoxAscent ?? size * .8;
    const descent = m.fontBoundingBoxDescent ?? size * .2;
    source.scale(ratio, ratio);
    source.translate(pad, 3 + (box.height + ascent - descent) / 2);
    source.scale(box.width / m.width, 1);
    source.fillText(text, 0, 0);
    return true;
  }

  function reveal(item, enabled) {
    item.canvas.hidden = !enabled;
    item.node.classList.toggle('fuzzing', enabled);
  }

  let start = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' ? -Infinity : null;
  let frame = 0, last = -Infinity, dirty = true;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    start ??= now;
    const t = Math.min(1, (now - start) / 1400);
    if (!dirty && t === 1 && now - last < (items.some(i => i.hover) ? 22 : 70)) return;
    last = now;
    const burst = (1 - t) ** 2.5;
    for (const item of items) {
      if (dirty) item.ready = prepare(item);
      if (!item.ready) { if (dirty) reveal(item, false); continue; }
      const {source, output, canvas, size, ratio, hover} = item;
      // Keep the type fully opaque. Limit even the first frame to a few pixels.
      const small = size < 24;
      const rest = small ? (hover ? .52 : .29) :
        (hover ? Math.min(2.2, size * .03) : Math.min(.88, Math.max(.54, size * .011)));
      const peak = Math.min(3, Math.max(.7, size * .042));
      const reach = (rest + (peak - rest) * burst) * ratio;
      const step = Math.max(1, Math.round((1 + 2 * burst * burst) * ratio));
      const {width, height} = canvas;
      output.clearRect(0, 0, width, height);
      for (let y = 0; y < height; y += step) {
        const shift = (Math.random() * 2 - 1) * reach;
        const dx = small ? Math.round(shift * 2) / 2 : Math.round(shift);
        output.drawImage(source.canvas, 0, y, width, step, dx, y, width, step);
      }
      if (dirty) reveal(item, true);
    }
    dirty = false;
  }

  let inView = true;
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (still.matches || !document.getSelection()?.isCollapsed) {
      items.forEach(item => reveal(item, false));
      start = -Infinity;
      dirty = true;
    } else if (inView && !document.hidden && !main.classList.contains('diving')) {
      frame = requestAnimationFrame(tick);
    }
  }
  const refresh = () => {
    // Keep the native text in place until the new line boxes have been measured.
    items.forEach(item => reveal(item, false));
    dirty = true;
  };
  window.addEventListener('resize', refresh);
  document.fonts?.addEventListener('loadingdone', refresh);
  document.addEventListener('selectionchange', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', event => {
    if (event.persisted) start = -Infinity;
    sync();
  });
  still.addEventListener('change', sync);
  // The profile name scrolls offscreen when reading the academic sections.
  const name = document.getElementById('profile-name');
  if (name && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }).observe(name);
  }
  new MutationObserver(sync).observe(main, {attributes: true, attributeFilter: ['class']});
  sync();
})();
