const root = document.documentElement;
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
root.classList.add('js');

/* ---------- Theme ---------- */
const toggle = $('#theme');
function setTheme(theme) {
  root.dataset.theme = theme;
  toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
}
setTheme(root.dataset.theme);
toggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  setTheme(next);
});
// Follow the system setting until the visitor picks a theme themselves.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!localStorage.getItem('theme')) setTheme(e.matches ? 'dark' : 'light');
});

$('#year').textContent = new Date().getFullYear();

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menu-btn');
const nav = $('#site-nav');
function setMenu(open) {
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
}
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

/* ---------- Highlight the current section in the nav ---------- */
const navLinks = [...nav.querySelectorAll('a')];
const spy = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    navLinks.forEach(a => {
      const active = a.hash === '#' + entry.target.id;
      a.classList.toggle('active', active);
      if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

/* ---------- Scroll reveal ---------- */
const revealer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) { entry.target.classList.add('in'); revealer.unobserve(entry.target); }
  }
}, { rootMargin: '0px 0px -8% 0px' });
function reveal(nodes) {
  nodes.forEach((n, i) => {
    n.classList.add('reveal');
    n.style.setProperty('--i', i % 6);
    revealer.observe(n);
  });
}
// The hero headline is left out on purpose: it's the first thing people see, so it shows immediately.
reveal(document.querySelectorAll('.term, .section > .eyebrow, .section > h2, .section > .lead, .section > .cta, .split, .skill-group'));
document.querySelectorAll('.chips').forEach(ul => [...ul.children].forEach((li, j) => li.style.setProperty('--j', j)));

/* ---------- Projects ---------- */
function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const num = i => String(i + 1).padStart(2, '0');

function media(p, eager) {
  return p.image
    ? el('img', {
        src: p.image,
        // Cards are at most ~430px wide, so phones and laptops pick the 640px file; the dialog picks the full one.
        srcset: p.imageSmall ? `${p.imageSmall} 640w, ${p.image} 1280w` : '',
        sizes: eager ? '(min-width: 900px) 860px, 100vw' : '(min-width: 1000px) 380px, (min-width: 700px) 50vw, 100vw',
        alt: `Screenshot of ${p.title}`, loading: eager ? 'eager' : 'lazy', decoding: 'async', width: 1280, height: 800
      })
    : el('div', { className: 'placeholder', role: 'img', ariaLabel: `${p.title}: screenshot coming soon` }, ['// screenshot coming soon']);
}

function links(p) {
  const out = [];
  if (p.demo) out.push(el('a', { href: p.demo, textContent: p.demoLabel || 'Live demo', target: '_blank', rel: 'noopener' }));
  if (p.code) out.push(el('a', { href: p.code, textContent: 'Code', target: '_blank', rel: 'noopener' }));
  return out;
}

function card(p, i) {
  const open = el('button', { type: 'button', className: 'card-open', textContent: p.title });
  open.addEventListener('click', () => openDialog(p, i));
  const peek = el('ul', { className: 'peek' }, p.tags.slice(0, 4).map(t => el('li', { textContent: t })));
  peek.setAttribute('aria-hidden', 'true');
  const article = el('article', { className: 'card' }, [
    el('div', { className: 'media' }, [media(p), peek]),
    el('div', { className: 'body' }, [
      el('p', { className: 'num', textContent: num(i) }),
      el('h3', {}, [open]),
      el('p', { className: 'role', textContent: p.role }),
      el('p', { className: 'summary', textContent: p.summary }),
      el('ul', { className: 'tags', ariaLabel: 'Tech stack' }, p.tags.map(t => el('li', { textContent: t }))),
      el('p', { className: 'links' }, [...links(p), el('span', { className: 'more', textContent: 'Details →' })])
    ])
  ]);
  article.style.viewTransitionName = `card-${i}`;
  article.dataset.tags = p.tags.join('|');
  return article;
}

/* ---------- Filters + "See all" ---------- */
// The first FEATURED projects in projects.json show by default; the rest sit behind "See all".
const FEATURED = 3;
function setupProjects(projects, cards) {
  const counts = new Map();
  projects.forEach(p => p.tags.forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
  // Only offer filters that match at least two projects.
  const tags = [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const bar = $('#filters');
  const status = $('#filter-status');
  const showAll = $('#show-all');
  let tag = 'All';
  let expanded = false;

  const buttons = ['All', ...tags].map(t => {
    const b = el('button', { type: 'button', className: 'chip', textContent: t });
    b.setAttribute('aria-pressed', t === 'All');
    b.addEventListener('click', () => { tag = t; render(true); });
    return b;
  });
  bar.replaceChildren(...buttons);

  function render(announce) {
    const update = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', b.textContent === tag));
      let shown = 0;
      cards.forEach((c, i) => {
        // A filter searches every project; "All" respects the featured cut-off until expanded.
        const match = tag === 'All' ? (expanded || i < FEATURED) : c.dataset.tags.split('|').includes(tag);
        c.hidden = !match;
        if (match) { shown++; c.classList.add('in'); }
      });
      const collapsible = tag === 'All' && cards.length > FEATURED;
      showAll.hidden = !collapsible;
      showAll.setAttribute('aria-expanded', expanded);
      showAll.textContent = expanded ? 'Show fewer' : `See all ${cards.length} projects`;
      if (announce) status.textContent = `Showing ${shown} project${shown === 1 ? '' : 's'}${tag === 'All' ? '' : ` using ${tag}`}.`;
    };
    if (announce && document.startViewTransition && !reduceMotion.matches) return document.startViewTransition(update).updateCallbackDone;
    update();
    return Promise.resolve();
  }

  showAll.addEventListener('click', () => {
    expanded = !expanded;
    render(true).then(() => {
      // Keyboard users land on the first newly shown project instead of losing their place.
      if (expanded) cards[FEATURED]?.querySelector('.card-open').focus({ preventScroll: true });
      else $('#projects').scrollIntoView({ block: 'start' });
    });
  });
  render(false);
}

/* ---------- Detail dialog ---------- */
const dialog = $('#project-dialog');
function openDialog(p, i) {
  $('.dialog-media', dialog).replaceChildren(media(p, true));
  $('#dlg-num').textContent = num(i);
  $('#dlg-title').textContent = p.title;
  $('#dlg-role').textContent = p.role;
  $('#dlg-summary').textContent = p.summary;
  $('#dlg-highlights').replaceChildren(...(p.highlights?.length
    ? [el('h3', { className: 'dlg-label', textContent: 'Highlights' }), el('ul', { className: 'highlights' }, p.highlights.map(h => el('li', { textContent: h })))]
    : []));
  $('#dlg-tags').replaceChildren(...p.tags.map(t => el('li', { textContent: t })));
  const l = links(p);
  $('#dlg-links').replaceChildren(...(l.length ? l : [el('span', { className: 'muted', textContent: 'Code and demo are private for this project.' })]));
  dialog.showModal();
}
$('.dialog-close', dialog).addEventListener('click', () => dialog.close());
// Click on the backdrop closes the dialog.
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

/* ---------- Copy email ---------- */
const copyBtn = $('#copy-email');
const copyStatus = $('#copy-status');
copyBtn.addEventListener('click', async () => {
  const label = $('span', copyBtn);
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    label.textContent = 'Copied!';
    copyStatus.textContent = 'Email address copied to clipboard.';
    copyBtn.classList.add('done');
  } catch {
    label.textContent = 'Copy failed';
    copyStatus.textContent = `Couldn't copy. The address is ${copyBtn.dataset.email}.`;
  }
  clearTimeout(copyBtn.timer);
  copyBtn.timer = setTimeout(() => { label.textContent = 'Copy email'; copyBtn.classList.remove('done'); }, 2000);
});

/* ---------- Load ---------- */
const list = $('#project-list');
fetch('projects.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(projects => {
    const cards = projects.map(card);
    list.replaceChildren(...cards);
    reveal(cards);
    setupProjects(projects, cards);
  })
  .catch(() => {
    list.replaceChildren(el('p', {}, ['Projects failed to load. See ', el('a', { href: 'https://github.com/seanorioque', textContent: 'my GitHub' }), '.']));
  });
