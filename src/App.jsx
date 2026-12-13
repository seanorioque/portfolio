import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Reveal from './Reveal.jsx';
import Projects from './Projects.jsx';
import Hero from './Hero.jsx';
import { EMAIL, RESUME, LINKEDIN, GITHUB, SKILLS } from './site.js';

const SECTIONS = ['projects', 'about', 'skills', 'experience', 'contact'];

function Eyebrow({ n, children }) {
  return <Reveal as="p" className="eyebrow"><span>{n}</span> {children}</Reveal>;
}

// Giphy meme GIFs that pop up in crazy mode.
const MEMES = ['Ju7l5y9osyymQ', '13CoXDiaCcCoyk', 'l0MYt5jPR6QX5pnqM', 'JIX9t2j0ZTN9S', 'QMHoU66sBXqqLqYvGO', 'xT0xeJpnrWC4XWblEk', '5VKbvrjxpVJCM', '3o7btPCcdNniyf0ArS']
  .map(id => `https://media.giphy.com/media/${id}/giphy.gif`);

function Crazy() {
  const [on, setOn] = useState(false);
  const [memes, setMemes] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('crazy', on);
    if (!on) { setMemes([]); return; }
    const t = setInterval(() => setMemes(m => [...m.slice(-24), {
      key: Date.now(), src: MEMES[Math.floor(Math.random() * MEMES.length)],
      x: Math.random() * 85, y: Math.random() * 80, r: Math.random() * 90 - 45,
      w: 120 + Math.random() * 260, dx: Math.random() * 60 - 30, dy: Math.random() * 60 - 30,
    }]), 400);
    return () => clearInterval(t);
  }, [on]);

  return <>
    <button className="crazy-btn" type="button" aria-pressed={on} aria-label={on ? 'Calm' : 'Crazy'} onClick={() => setOn(!on)}>
      <span aria-hidden="true">{on ? '😌' : '🤪'}</span><span className="crazy-label" aria-hidden="true">{on ? 'Calm' : 'Crazy'}</span>
    </button>
    {createPortal(<div className="memes">{memes.map(m => (
      <img key={m.key} className="meme" src={m.src} alt="Meme GIF (click to dismiss)"
        style={{ left: `${m.x}vw`, top: `${m.y}vh`, '--w': `${m.w}px`, '--r': `${m.r}deg`, '--dx': `${m.dx}vw`, '--dy': `${m.dy}vh` }}
        onClick={() => setMemes(ms => ms.filter(x => x.key !== m.key))} />
    ))}</div>, document.body)}
  </>;
}

function Header() {
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(null);

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);

  // Follow the system setting until the visitor picks a theme themselves.
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = e => { if (!localStorage.getItem('theme')) setTheme(e.matches ? 'dark' : 'light'); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = e => { if (e.key === 'Escape') { setMenuOpen(false); document.getElementById('menu-btn').focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Highlight the section currently in the middle of the screen.
  useEffect(() => {
    const spy = new IntersectionObserver(entries => {
      for (const e of entries) setActive(a => e.isIntersecting ? e.target.id : a === e.target.id ? null : a);
    }, { rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(id => spy.observe(document.getElementById(id)));
    return () => spy.disconnect();
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    setTheme(next);
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a className="brand" href="#top">sean<span>.</span>orioque</a>
        <button id="menu-btn" className="icon-btn menu-btn" type="button" aria-expanded={menuOpen} aria-controls="site-nav"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          <span aria-hidden="true"></span>
        </button>
        <nav id="site-nav" aria-label="Main" className={menuOpen ? 'open' : undefined} onClick={e => e.target.closest('a') && setMenuOpen(false)}>
          {SECTIONS.map(id => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : undefined} aria-current={active === id || undefined}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
          <a className="nav-resume" {...RESUME}>Résumé <span aria-hidden="true">↓</span></a>
        </nav>
        <Crazy />
        <button id="theme" className="icon-btn" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={toggleTheme}>
          <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
          <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" /></svg>
        </button>
      </div>
    </header>
  );
}

function CopyEmail() {
  const [state, setState] = useState({ label: 'Copy email', status: '', done: false });
  useEffect(() => {
    if (!state.status) return;
    const t = setTimeout(() => setState(s => ({ ...s, label: 'Copy email', done: false })), 2000);
    return () => clearTimeout(t);
  }, [state.status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setState({ label: 'Copied!', status: 'Email address copied to clipboard.', done: true });
    } catch {
      setState({ label: 'Copy failed', status: `Couldn't copy. The address is ${EMAIL}.`, done: false });
    }
  }

  return <>
    <button className={`btn ghost copy${state.done ? ' done' : ''}`} type="button" onClick={copy}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
      <span>{state.label}</span>
    </button>
    <p className="visually-hidden" aria-live="polite">{state.status}</p>
  </>;
}

export default function App() {
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header />

    <main id="main">
      <Hero />

      <Projects />

      <section id="about" className="container section">
        <Eyebrow n="02">About</Eyebrow>
        <Reveal className="split" i={1}>
          <h2>Full-stack systems for real workflows.</h2>
          <div className="prose">
            <p>I'm a Computer Science student expecting to graduate in 2027, currently working as a Software Development Intern. Most of my projects are full-stack systems for real workflows: ordering, visitor logs, procurement approvals, and records management. I've built them with React and TypeScript on the web, Flutter on mobile, and Laravel, Firebase, and Supabase on the back end.</p>
            <p>I'm looking for internship and entry-level roles in software development and data analysis.</p>
          </div>
        </Reveal>
      </section>

      <section id="skills" className="container section">
        <Eyebrow n="03">Skills</Eyebrow>
        <Reveal className="split" i={1}>
          <h2>Tools I work with.</h2>
          <div className="skill-groups">
            {SKILLS.map(([group, items], i) => (
              <Reveal key={group} className="skill-group" i={i}>
                <h3>{group}</h3>
                <ul className="chips">{items.map((s, j) => <li key={s} style={{ '--j': j }}>{s}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="experience" className="container section">
        <Eyebrow n="04">Experience &amp; Education</Eyebrow>
        <Reveal className="split" i={1}>
          <h2>Where I've been.</h2>
          <ol className="timeline">
            <li>
              <p className="when">Sep 2026 – Present</p>
              <h3>Software Development Intern</h3>
              <p className="muted">Agricultural Training Institute</p>
              <ul>
                <li>Continued development of a web-based procurement tracking system for the Bids and Awards Committee (BAC), working from existing legacy code.</li>
                <li>Built a reusable web-based survey form with an admin analytics dashboard to collect and summarize BAC feedback.</li>
                <li>Wrote a Software Requirements Specification (SRS) and reviewed features with the supervisor before implementation.</li>
              </ul>
            </li>
            <li>
              <p className="when">Expected 2027</p>
              <h3>BS Computer Science</h3>
              <p className="muted">New Era University</p>
            </li>
            <li>
              <p className="when">Certifications</p>
              <h3>IBM Data Analyst Professional Certificate</h3>
              <h3>DataCamp SQL Associate</h3>
            </li>
          </ol>
        </Reveal>
      </section>

      <section id="contact" className="container section contact">
        <Eyebrow n="05">Contact</Eyebrow>
        <Reveal as="h2" className="big" i={1}>Let's work together.</Reveal>
        <Reveal as="p" className="lead" i={2}>I'm open to internship and entry-level opportunities. Email is the best way to reach me.</Reveal>
        <div className="email-row">
          <a className="btn" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <CopyEmail />
        </div>
        <ul className="contact-links">
          <li><a {...RESUME}>Download résumé<span className="muted">PDF, 90 KB</span><span aria-hidden="true">↓</span></a></li>
          <li><a href={LINKEDIN} target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">↗</span></a></li>
          <li><a href={GITHUB} target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a></li>
        </ul>
      </section>
    </main>

    <footer className="container"><p>© {new Date().getFullYear()} Sean Booker C. Orioque · Built with React &amp; Vite</p></footer>
  </>;
}
