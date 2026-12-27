// Pointer emphasis inspired by React Bits' VariableProximity.
// https://reactbits.dev/text-animations/variable-proximity
export function variableProximity(node: HTMLElement) {
  if (!CSS.supports('mask-image', 'radial-gradient(black, transparent)') ||
      !CSS.supports('-webkit-text-stroke', '1px')) return;

  // Times has no continuous weight axis. Mask a slightly heavier impression
  // of the same paragraph, preserving native kerning, line breaks and selection.
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const ink = document.createElement('span');
  ink.className = 'proximity-ink';
  ink.setAttribute('aria-hidden', 'true');
  ink.dataset.copy = node.textContent ?? '';
  node.append(ink);

  function leave() {
    ink.classList.remove('is-active');
  }
  function move(e: PointerEvent) {
    if (reduced.matches || !document.getSelection()?.isCollapsed) return;
    const box = node.getBoundingClientRect();
    ink.style.setProperty('--x', e.clientX - box.left + 'px');
    ink.style.setProperty('--y', e.clientY - box.top + 'px');
    ink.classList.add('is-active');
  }

  node.addEventListener('pointermove', move);
  node.addEventListener('pointerdown', move);
  node.addEventListener('pointerleave', leave);
  node.addEventListener('pointercancel', leave);
  node.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
  window.addEventListener('scroll', leave, {passive: true});
  window.addEventListener('resize', leave);
  window.addEventListener('blur', leave);
  document.addEventListener('visibilitychange', leave);
  document.addEventListener('selectionchange', () => { if (!document.getSelection()?.isCollapsed) leave(); });
  reduced.addEventListener('change', leave);
}
