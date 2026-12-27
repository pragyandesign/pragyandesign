const nav = document.querySelector('.nav');
const bar = nav.querySelector('.nav__bar');
const toggle = nav.querySelector('.nav__toggle');

// Scroll state. Two thresholds stop flicker around the trigger point.
function onScroll() {
  if (window.scrollY > 24) nav.classList.add('is-scrolled');
  else if (window.scrollY < 8) nav.classList.remove('is-scrolled');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  bar.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => setMenu(!bar.classList.contains('is-open')));
nav.querySelectorAll('.nav__menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  setMenu(false);
  if (nav.contains(document.activeElement)) document.activeElement.blur();
});
window.matchMedia('(min-width: 768px)').addEventListener('change', () => setMenu(false));

// Light is the default. A visitor's choice is remembered in their browser.
const root = document.documentElement;
const themeButton = nav.querySelector('.theme');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));

themeButton.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  const apply = () => {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeButton.setAttribute('aria-pressed', String(dark));
  };
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  // Soft cross-fade of the whole page where the browser supports it.
  if (document.startViewTransition && !calm.matches) document.startViewTransition(apply);
  else apply();
});
