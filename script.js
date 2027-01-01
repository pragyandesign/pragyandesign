const root = document.documentElement;
const nav = document.querySelector('.nav');
const toggle = nav.querySelector('.nav__toggle');
const themeSwitch = nav.querySelector('.switch');
const main = document.querySelector('main');

// Glass appears once the page moves. Two thresholds stop flicker.
function onScroll() {
  if (window.scrollY > 16) nav.classList.add('is-scrolled');
  else if (window.scrollY < 4) nav.classList.remove('is-scrolled');
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Light is the default. The visitor's choice is remembered in their browser.
themeSwitch.setAttribute('aria-checked', String(root.dataset.theme === 'dark'));
themeSwitch.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.classList.add('no-fade'); // colors flip at once, only the knob moves
  if (dark) root.dataset.theme = 'dark';
  else delete root.dataset.theme;
  themeSwitch.setAttribute('aria-checked', String(dark));
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-fade')));
});

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
  main.inert = open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('.nav__menu a, .brand').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
window.matchMedia('(min-width: 768px)').addEventListener('change', () => setMenu(false));

// Links that have no destination yet do nothing instead of jumping to the top.
document.querySelectorAll('[data-todo]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

// "Copy my email" and "Let's Talk" both copy the address
function copyFallback(text) {
  const field = Object.assign(document.createElement('textarea'), { value: text });
  document.body.append(field);
  field.select();
  const ok = document.execCommand('copy');
  field.remove();
  return ok;
}
document.querySelectorAll('[data-copy]').forEach(button => {
  const label = button.querySelector('[data-label]');
  const original = label.textContent;
  let timer;
  button.addEventListener('click', async () => {
    const email = button.dataset.copy;
    let ok = true;
    try { await navigator.clipboard.writeText(email); }
    catch (e) { ok = copyFallback(email); }
    if (!ok) { window.location.href = 'mailto:' + email; return; }
    // hold the width so nothing beside the button moves
    if (!button.style.width) button.style.width = button.offsetWidth + 'px';
    button.classList.add('is-copied');
    label.textContent = 'Email copied';
    clearTimeout(timer);
    timer = setTimeout(() => {
      label.textContent = original;
      button.classList.remove('is-copied');
      button.style.width = '';
    }, 2000);
  });
});

// Footer year stays current
document.querySelector('[data-year]').textContent = new Date().getFullYear();
