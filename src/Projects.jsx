import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Reveal from './Reveal.jsx';
import projects from './projects.json';
import { STACK } from './site.js';

// The first FEATURED projects in projects.json show by default; the rest sit behind "See all".
const FEATURED = 3;
const num = i => String(i + 1).padStart(2, '0');

// Offer filters for tags on two or more projects, plus any hero-stack tag a project uses; most used first.
const counts = new Map();
projects.forEach(p => p.tags.forEach(t => counts.set(t, (counts.get(t) || 0) + 1)));
const TAGS = ['All', ...[...counts].filter(([t, n]) => n > 1 || STACK.includes(t)).sort((a, b) => b[1] - a[1]).map(([t]) => t)];

// Animate a state change with a view transition where supported.
function transition(update) {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    return document.startViewTransition(() => flushSync(update)).updateCallbackDone;
  flushSync(update);
  return Promise.resolve();
}

function Media({ p, eager }) {
  // A missing or broken image file falls back to the placeholder.
  const [broken, setBroken] = useState(false);
  if (!p.image || broken) return <div className="placeholder" role="img" aria-label={`${p.title}: screenshot coming soon`}>// screenshot coming soon</div>;
  return (
    <img
      src={p.image} onError={() => setBroken(true)}
      // Cards are at most ~430px wide, so phones and laptops pick the 640px file; the dialog picks the full one.
      srcSet={p.imageSmall ? `${p.imageSmall} 640w, ${p.image} 1280w` : undefined}
      sizes={eager ? '(min-width: 900px) 860px, 100vw' : '(min-width: 1000px) 380px, (min-width: 700px) 50vw, 100vw'}
      alt={p.alt || `Screenshot of ${p.title}`} loading={eager ? 'eager' : 'lazy'} decoding="async" width="1280" height="800"
    />
  );
}

function Links({ p }) {
  return <>
    {p.demo && <a href={p.demo} target="_blank" rel="noopener">{p.demoLabel || 'Live demo'}</a>}
    {p.code && <a href={p.code} target="_blank" rel="noopener">Code</a>}
  </>;
}

function Card({ p, i, hidden, onOpen }) {
  return (
    <Reveal as="article" className="card" i={i} hidden={hidden} style={{ viewTransitionName: `card-${i}` }}>
      <div className="media">
        <Media p={p} />
        <ul className="peek" aria-hidden="true">{p.tags.slice(0, 4).map(t => <li key={t}>{t}</li>)}</ul>
      </div>
      <div className="body">
        <p className="num">{num(i)}</p>
        <h3><button type="button" className="card-open" onClick={onOpen}>{p.title}</button></h3>
        <p className="role">{p.role}</p>
        <p className="summary">{p.summary}</p>
        <ul className="tags" aria-label="Tech stack">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
        <p className="links"><Links p={p} /><span className="more">Details →</span></p>
      </div>
    </Reveal>
  );
}

function ProjectDialog({ selected, onClose }) {
  const ref = useRef(null);
  // Keep the last project rendered while the dialog fades out after closing.
  const last = useRef(null);
  if (selected) last.current = selected;
  useEffect(() => { if (selected) ref.current.showModal(); }, [selected]);
  const { p, i } = last.current || {};
  return (
    // Click on the backdrop closes the dialog.
    <dialog ref={ref} className="dialog" aria-labelledby="dlg-title" onClose={onClose} onClick={e => e.target === ref.current && ref.current.close()}>
      {p && <div className="dialog-inner">
        <button className="icon-btn dialog-close" type="button" aria-label="Close" onClick={() => ref.current.close()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <div className="dialog-media">{p.video
          ? <video src={p.video} poster={p.image} autoPlay muted loop playsInline controls aria-label={`${p.title} explainer video`} />
          : <Media p={p} eager />}</div>
        <div className="dialog-body">
          <p className="num">{num(i)}</p>
          <h2 id="dlg-title">{p.title}</h2>
          <p className="role">{p.role}</p>
          <p>{p.summary}</p>
          {p.highlights?.length > 0 && <>
            <h3 className="dlg-label">Highlights</h3>
            <ul className="highlights">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          </>}
          <h3 className="dlg-label">Tech used</h3>
          <ul className="tags">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
          <p className="links">
            {p.demo || p.code ? <Links p={p} /> : <span className="muted">Code and demo are private for this project.</span>}
          </p>
        </div>
      </div>}
    </dialog>
  );
}

export default function Projects() {
  const [tag, setTag] = useState('All');
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState(null);
  const listRef = useRef(null);

  // A filter searches every project; "All" respects the featured cut-off until expanded.
  const visible = (p, i, t = tag, exp = expanded) => t === 'All' ? exp || i < FEATURED : p.tags.includes(t);
  const announce = (t, exp) => {
    const n = projects.filter((p, i) => visible(p, i, t, exp)).length;
    setStatus(`Showing ${n} project${n === 1 ? '' : 's'}${t === 'All' ? '' : ` using ${t}`}.`);
  };

  function pick(t) {
    transition(() => { setTag(t); announce(t, expanded); });
  }

  function toggleAll() {
    const exp = !expanded;
    transition(() => { setExpanded(exp); announce(tag, exp); }).then(() => {
      // Keyboard users land on the first newly shown project instead of losing their place.
      if (exp) listRef.current.querySelectorAll('.card-open')[FEATURED]?.focus({ preventScroll: true });
      else document.getElementById('projects').scrollIntoView({ block: 'start' });
    });
  }

  return (
    <section id="projects" className="container section">
      <Reveal as="p" className="eyebrow"><span>01</span> Projects</Reveal>
      <Reveal as="h2" i={1}>Selected work.</Reveal>
      <div className="filters" role="group" aria-label="Filter projects by technology">
        {TAGS.map(t => <button key={t} type="button" className="chip" aria-pressed={t === tag} onClick={() => pick(t)}>{t}</button>)}
      </div>
      <p className="visually-hidden" aria-live="polite">{status}</p>
      <div id="project-list" className="grid" ref={listRef}>
        {projects.map((p, i) => <Card key={p.title} p={p} i={i} hidden={!visible(p, i)} onOpen={() => setSelected({ p, i })} />)}
      </div>
      <p className="show-all-wrap">
        <button className="btn ghost" type="button" aria-expanded={expanded} aria-controls="project-list"
          hidden={tag !== 'All' || projects.length <= FEATURED} onClick={toggleAll}>
          {expanded ? 'Show fewer' : `See all ${projects.length} projects`}
        </button>
      </p>
      <ProjectDialog selected={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
