import { animate, stagger } from 'framer-motion/dom';
import { variableProximity } from './proximity';
import { mountOcean } from './ocean';
import './style.css';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const one = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];

one('#year').textContent = String(new Date().getFullYear());

const themeKey = 'yiqian-theme-override';
const toggle = one<HTMLButtonElement>('.theme-toggle');
function theme(light: boolean) {
  root.dataset.theme = light ? 'light' : 'dark';
  one<HTMLMetaElement>('#theme-color-meta').content = light ? '#f7f5ed' : '#000000';
  toggle.title = 'Switch to ' + (light ? 'dark' : 'light') + ' mode';
  toggle.setAttribute('aria-label', toggle.title);
}
theme(root.dataset.theme === 'light');
toggle.hidden = false;
toggle.addEventListener('click', () => {
  theme(root.dataset.theme === 'dark');
  try { localStorage.setItem(themeKey, root.dataset.theme!); } catch { /* Private browsing */ }
});
window.addEventListener('storage', e => {
  if (e.key === themeKey) theme(e.newValue === 'light');
});

const papers = all('.publication[data-topic]');
const filters = all<HTMLButtonElement>('[data-publication-filter]');
function filter(topic: string) {
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.publicationFilter === topic));
  }
  for (const paper of papers) paper.hidden = topic !== 'all' && paper.dataset.topic !== topic;
  const count = papers.filter(paper => !paper.hidden).length;
  one('#publication-count').textContent = `Showing ${count} of ${papers.length} publications`;
}
one('#publication-toolbar').hidden = false;
filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.publicationFilter!)));
window.addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.publication[hidden]')) {
    filter('all');
    target.scrollIntoView();
  }
});

const links = all<HTMLAnchorElement>('#nav-links a');
const targets = links.map(link => one(link.hash));
function updateNavigation() {
  const edge = Math.max(82, Math.min(innerHeight * .25, 160));
  // The final sections can be too short to scroll all the way to the header.
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const pinned = bottom ? targets.find(section => section.id === location.hash.slice(1) &&
    section.getBoundingClientRect().top >= 0 && section.getBoundingClientRect().top < innerHeight) : null;
  links.forEach((link, i) => {
    const box = targets[i].getBoundingClientRect();
    if (pinned ? pinned === targets[i] : box.top <= edge && box.bottom > edge) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
window.addEventListener('hashchange', updateNavigation);
updateNavigation();

// React Bits ShinyText, adapted for the static headings. Only animate visible titles.
if ('IntersectionObserver' in window) {
  const shine = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('shiny-text', entry.isIntersecting);
    }
  });
  all('.section-header h2').forEach(heading => shine.observe(heading));
}

const ease = [.16, 1, .3, 1] as const;
variableProximity(one('.hero-bio'));
if (!reduced.matches && !root.classList.contains('from-intro')) {
  animate(one('#profile-name'), { y: [20,0], opacity: [0,1] }, { duration: .75, ease });
  animate(all('.hero-bio, .contact'), { y: [20,0], opacity: [0,1] },
    { duration: .64, delay: stagger(.16, { startDelay: .30 }), ease });
}

mountOcean(one<HTMLCanvasElement>('canvas.ocean'));
