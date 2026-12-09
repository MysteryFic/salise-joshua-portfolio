'use strict';

const DATA_URL = 'data/portfolio.json'; // relative path: works under a GitHub Pages repo subpath
const $ = (sel, root = document) => root.querySelector(sel);

/* ---------- helpers ---------- */
function make(tag, { cls, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  if (attrs) Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  children.forEach((child) => node.append(child));
  return node;
}

function makeLink(text, href, cls) {
  const a = make('a', { text, cls, attrs: { href } });
  if (/^https?:/i.test(href)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  return a;
}

/* ---------- loading / error states ---------- */
function showLoading() {
  const status = $('#status');
  status.className = 'status';
  status.hidden = false;
  status.replaceChildren(
    make('span', { cls: 'spinner', attrs: { 'aria-hidden': 'true' } }),
    make('p', { text: 'Loading portfolio…' })
  );
}

function showError(err) {
  const status = $('#status');
  status.className = 'status error';
  status.hidden = false;
  const retry = make('button', { cls: 'btn-ghost', text: 'Try again', attrs: { type: 'button' } });
  retry.addEventListener('click', loadPortfolio);
  status.replaceChildren(
    make('p', { text: `The portfolio could not be loaded. ${err.message} Check your connection and try again.` }),
    retry
  );
}

/* ---------- fetch + parse ---------- */
async function loadPortfolio() {
  showLoading();
  try {
    const response = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`The data file returned status ${response.status}.`);
    }
    const data = await response.json();
    renderAll(data);
    $('#status').hidden = true;
    $('#content').hidden = false;
    initActiveNav();
  } catch (err) {
    console.error(err);
    showError(err);
  }
}

/* ---------- rendering (every list is built from the JSON arrays) ---------- */
function renderAll(data) {
  const { personalInfo: p, about, skills, education, projects, socialLinks } = data;

  document.title = `${p.fullName} | Portfolio`;
  $('#site-brand').textContent = p.fullName.split(/\s+/)[0];

  $('#hero-role').textContent = p.role;
  $('#hero-name-value').textContent = p.fullName;
  $('#hero-tagline').textContent = p.tagline;
  const cta = $('#hero-cta');
  cta.textContent = p.ctaText;
  cta.href = p.ctaLink;
  const img = $('#hero-img');
  img.src = p.profileImage;
  img.alt = p.profileImageAlt;

  $('#about-title').textContent = about.title;
  $('#about-intro').replaceChildren(...about.intro.map((t) => make('p', { text: t })));
  $('#interests-list').replaceChildren(...about.interests.map((t) => make('li', { text: t })));
  $('#goals-list').replaceChildren(...about.goals.map((t) => make('li', { text: t })));

  $('#skills-grid').replaceChildren(...skills.map((group) =>
    make('article', {}, [
      make('h3', { text: group.category }),
      make('ul', {}, group.items.map((item) => make('li', { text: item })))
    ])
  ));

  renderProjects(projects);

  $('#education-list').replaceChildren(...education.map((e) =>
    make('article', {}, [
      make('h3', { text: e.institution }),
      make('p', { text: e.program }),
      make('p', { cls: 'years', text: e.years }),
      make('p', { text: e.description })
    ])
  ));

  const contacts = [];
  if (p.email) {
    const emailLink = makeLink('Email', `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(p.email)}`, 'email-link');
    emailLink.prepend(make('span', { cls: 'email-icon', text: '✉', attrs: { 'aria-hidden': 'true' } }));
    contacts.push(emailLink);
  }
  socialLinks.forEach((s) => contacts.push(makeLink(s.label, s.url)));
  $('#contact-list').replaceChildren(...(contacts.length
    ? contacts.map((a) => make('li', {}, [a]))
    : [make('li', { text: 'No contact links have been added yet.' })]));

  $('#footer-text').textContent = `© ${new Date().getFullYear()} ${p.fullName}. All rights reserved.`;
}

function renderProjects(projects) {
  const grid = $('#projects-grid');
  grid.replaceChildren(...projects.map((proj) => {
    const children = [];
    if (proj.image) {
      children.push(make('img', { attrs: { src: proj.image, alt: proj.imageAlt || proj.title, width: '800', height: '500', loading: 'lazy' } }));
    }

    const body = [
      make('p', { cls: 'project-meta', text: proj.category || 'Project' }),
      make('h3', { text: proj.title }),
      make('p', { text: proj.description }),
      make('ul', { cls: 'tags' }, proj.technologies.map((t) => make('li', { text: t })))
    ];
    if (proj.link) body.push(makeLink(proj.linkText || 'View project', proj.link));
    children.push(make('div', { cls: 'card-body' }, body));

    return make('article', { attrs: { 'data-category': proj.category || '' } }, children);
  }));
  buildFilters(projects);
}

/* ---------- interaction 1: project filter ---------- */
function buildFilters(projects) {
  const box = $('#project-filters');
  const cats = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  if (cats.length < 3) { box.replaceChildren(); return; }
  box.replaceChildren(...cats.map((cat) => {
    const btn = make('button', { text: cat, attrs: { type: 'button', 'aria-pressed': String(cat === 'All') } });
    btn.addEventListener('click', () => {
      let shown = 0;
      document.querySelectorAll('#projects-grid article').forEach((card) => {
        const match = cat === 'All' || card.dataset.category === cat;
        card.hidden = !match;
        if (match) shown++;
      });
      box.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      $('#filter-status').textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'} in ${cat}.`;
    });
    return btn;
  }));
}

/* ---------- interaction 2: dark / light theme ---------- */
function initTheme() {
  const root = document.documentElement;
  const btn = $('#theme-toggle');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
  const apply = (theme) => {
    root.dataset.theme = theme;
    btn.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
  };
  apply(saved || (prefersLight ? 'light' : 'dark'));
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });
}

/* ---------- interaction 3: mobile menu ---------- */
function initMenu() {
  const btn = $('#menu-toggle');
  const nav = $('#site-nav');
  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  };
  btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

/* ---------- interaction 4: active navigation link ---------- */
function initActiveNav() {
  const links = [...document.querySelectorAll('#site-nav a')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => {
    const section = document.getElementById(a.getAttribute('href').slice(1));
    if (section) observer.observe(section);
  });
}

/* ---------- interaction 5: back-to-top button ---------- */
function initToTop() {
  const btn = $('#to-top');
  window.addEventListener('scroll', () => { btn.hidden = window.scrollY < 600; }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0 }));
}

/* ---------- interaction 6: cursor-following light ---------- */
function initCursorLight() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = make('div', { cls: 'cursor-glow', attrs: { 'aria-hidden': 'true' } });
  document.body.append(glow);

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let visible = false;
  let frameId = null;

  const animate = () => {
    glow.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
    document.documentElement.style.setProperty('--cursor-x', `${targetX}px`);
    document.documentElement.style.setProperty('--cursor-y', `${targetY}px`);
    frameId = requestAnimationFrame(animate);
  };

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    targetX = event.clientX;
    targetY = event.clientY;
    if (!visible) {
      visible = true;
      glow.classList.add('cursor-active');
      frameId = requestAnimationFrame(animate);
    }
  }, { passive: true });

  document.documentElement.addEventListener('mouseleave', () => {
    visible = false;
    glow.classList.remove('cursor-active');
    if (frameId) cancelAnimationFrame(frameId);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMenu();
  initToTop();
  initCursorLight();
  loadPortfolio();
});
