const root = document.documentElement;
document.getElementById('theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
});
document.getElementById('year').textContent = new Date().getFullYear();

function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function card(p) {
  const media = p.image
    ? el('img', { src: p.image, alt: `Screenshot of ${p.title}`, loading: 'lazy', width: 1280, height: 800 })
    : el('div', { className: 'placeholder', role: 'img', ariaLabel: `${p.title} (screenshot coming soon)` }, [p.title]);

  const links = [];
  if (p.demo) links.push(el('a', { href: p.demo, textContent: p.demoLabel || 'Live demo', target: '_blank', rel: 'noopener' }));
  if (p.code) links.push(el('a', { href: p.code, textContent: 'Code', target: '_blank', rel: 'noopener' }));

  return el('article', { className: 'card' }, [
    media,
    el('div', { className: 'body' }, [
      el('h3', { textContent: p.title }),
      el('p', { className: 'muted', textContent: p.role }),
      el('p', { textContent: p.summary }),
      el('ul', { className: 'tags', ariaLabel: 'Tech stack' }, p.tags.map(t => el('li', { textContent: t }))),
      links.length ? el('p', { className: 'links' }, links) : ''
    ])
  ]);
}

const list = document.getElementById('project-list');
fetch('projects.json')
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(projects => list.replaceChildren(...projects.map(card)))
  .catch(() => {
    list.replaceChildren(el('p', {}, ['Projects failed to load. See ', el('a', { href: 'https://github.com/seanorioque', textContent: 'my GitHub' }), '.']));
  });
