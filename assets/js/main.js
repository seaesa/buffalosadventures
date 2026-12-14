// Shared behaviours for every page. Each block runs only if its elements exist.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const params = new URLSearchParams(location.search);

// Tour filters (home + tours.html); ?len=half|1|multi preselects
const grid = $('#tourGrid');
function applyFilter(f) {
  $$('.filter').forEach(b => b.classList.toggle('is-active', b.dataset.filter === f));
  $$('.tour', grid).forEach(el => {
    el.hidden = !(f === 'all' || el.dataset.len === f);
    if (!el.hidden) { el.style.animation = 'none'; el.offsetHeight; el.style.animation = ''; }
  });
}
if (grid) {
  $$('.filter').forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));
  if (['half', '1', 'multi'].includes(params.get('len'))) applyFilter(params.get('len'));
}

// Hero slideshow (6s)
const slides = $$('.hero__slide');
const caption = $('#heroCaption');
if (slides.length > 1) {
  let cur = 0;
  setInterval(() => {
    slides[cur].classList.remove('is-active');
    cur = (cur + 1) % slides.length;
    slides[cur].classList.add('is-active');
    if (caption) caption.textContent = $('figcaption', slides[cur]).textContent;
  }, 6000);
}

// Carousels
$$('[data-carousel]').forEach(c => {
  const track = $('[data-track]', c);
  const step = () => track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
  $('[data-prev]', c).addEventListener('click', () => track.scrollBy({left: -step()}));
  $('[data-next]', c).addEventListener('click', () => track.scrollBy({left: step()}));
});

// Header shadow + mobile menu
const header = $('#header');
addEventListener('scroll', () => header.classList.toggle('is-scrolled', scrollY > 10), {passive: true});
const burger = $('#burger');
const nav = $('.header__nav');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) nav.style.maxHeight = (innerHeight - header.getBoundingClientRect().bottom + nav.offsetHeight) + 'px';
};
burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$$('.drop__toggle').forEach(t => t.addEventListener('click', () => {
  const open = t.parentElement.classList.toggle('is-open');
  t.setAttribute('aria-expanded', open);
}));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
matchMedia('(min-width:1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

// Photo lightbox
const lb = $('#lightbox');
if (lb) {
  const items = $$('.album__item');
  const img = lb.appendChild(document.createElement("img"));
  img.alt = "";
  let i = 0;
  const show = n => { i = (n + items.length) % items.length; img.src = items[i].dataset.full; lb.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
  items.forEach((b, n) => b.addEventListener('click', () => show(n)));
  $('.lightbox__close', lb).addEventListener('click', close);
  $('.lightbox__nav--prev', lb).addEventListener('click', () => show(i - 1));
  $('.lightbox__nav--next', lb).addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
}

// Flexible-length tour: picking N days shows that plan's days, renumbers them and sums km
const itin = $('#itin');
if (itin) {
  const plans = JSON.parse(itin.dataset.plans);
  const days = $$('.itin__day', itin);
  const show = n => {
    const keys = plans[n];
    let lo = 0, hi = 0, i = 0, last;
    days.forEach(d => {
      const on = keys.includes(d.dataset.key);
      d.hidden = !on;
      if (!on) return;
      $('.itin__n', d).textContent = ++i;
      const [a, b] = $('.itin__km', d).textContent.match(/\d+/g).map(Number);
      lo += a; hi += b; last = d;
    });
    $('#kmTotal').textContent = lo + ' - ' + hi;
    $('#daysTotal').textContent = $('#bookDays').textContent = n + (n > 1 ? ' days' : ' day');
    $('#daysEnd').textContent = $('.itin__night', last).textContent.replace('Overnight: ', '').replace('—', 'Hue');
    $('#bookBtn').href = '/contact-us/?tour=cv&days=' + n;
    $$('.days__btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.days == n));
  };
  $$('.days__btn').forEach(b => b.addEventListener('click', () => show(b.dataset.days)));
  show(plans[params.get('days')] ? params.get('days') : 9);
}

// Contact form (demo: validates, sends nothing); ?tour=ID preselects
const form = $('#contactForm');
if (form) {
  const t = params.get('tour');
  if (t) $('#tourSelect').value = t;
  const d = params.get('days');
  if (d) form.message.value = `I'd like the ${d}-day version of this trip.`;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    form.reset();
    $('#formOk').hidden = false;
  });
}

// Reveal on scroll
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
}), {rootMargin: '0px 0px -10% 0px'});
$$('.section .h2, .why__card, .split, .banner__inner, .feature, .bike, .member, .album').forEach(el => { el.classList.add('reveal'); io.observe(el); });
