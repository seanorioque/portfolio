import { useEffect, useRef, useState } from 'react';
import { RESUME, STACK } from './site.js';

const NAME = 'Sean Booker C. Orioque';
const OPEN = ['Internship', 'Entry-level', 'Software dev', 'Data analysis'];
// Each field exists twice: handwritten on the paper and typeset in the app. They share a data-k key.
const KEYS = ['name', 'role', 'school', 'stack', 'open'];
const TILT = -1.4; // the sheet's rotation, in degrees

const clamp = x => Math.min(1, Math.max(0, x));
const ease = t => 1 - (1 - t) ** 3;
const lerp = (a, b, t) => a + (b - a) * t;

/*
  Progress p runs 0 (paper) → 1 (app). Scrolling past the top of the page plays it forward, scrolling back to
  the top plays it back, and the Digitize button toggles it. Every field flies between its two positions
  (FLIP: measured once, then only transform and opacity change), staggered by its order in KEYS.
*/
const SCROLL_TRIGGER = 40; // px scrolled before the paper digitizes on its own
const DURATION = 1300;

export default function Hero() {
  const stage = useRef(null);
  const toggle = useRef(() => {});
  const [digital, setDigital] = useState(false);

  useEffect(() => {
    const st = stage.current;
    const pairs = KEYS.map(k => [st.querySelector(`.paper [data-k=${k}]`), st.querySelector(`.app [data-k=${k}]`)]);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let below = scrollY > SCROLL_TRIGGER, target = below ? 1 : 0, p = target, geo = [], anim = 0;

    function render() {
      st.style.setProperty('--deco', 1 - clamp((p - .05) / .35));
      st.style.setProperty('--app', clamp((p - .45) / .35));
      pairs.forEach(([paper, app], i) => {
        const g = geo[i];
        if (!g) return;
        const e = ease(clamp((p - i * .06) / .6));
        app.style.transform = e === 1 ? '' :
          `translate(${(1 - e) * g.dx}px,${(1 - e) * g.dy}px) scale(${lerp(g.s, 1, e)}) rotate(${(1 - e) * TILT}deg)`;
        app.style.opacity = clamp((e - .2) / .35);
        paper.style.transform = e === 0 ? '' :
          `translate(${-e * g.dx}px,${-e * g.dy}px) scale(${lerp(1, 1 / g.s, e)}) rotate(${-e * TILT}deg)`;
        paper.style.opacity = 1 - clamp((e - .1) / .35);
      });
    }

    function measure() {
      pairs.forEach(([a, b]) => { a.style.transform = b.style.transform = ''; });
      geo = pairs.map(([paper, app]) => {
        const a = paper.getBoundingClientRect(), b = app.getBoundingClientRect();
        return { dx: a.left - b.left, dy: a.top - b.top, s: Math.min(a.height / b.height, a.width / b.width) };
      });
      render();
    }

    function go(t) {
      target = t;
      setDigital(t === 1);
      cancelAnimationFrame(anim);
      if (reduce.matches) { p = t; render(); return; }
      const from = p, t0 = performance.now(), dur = DURATION * Math.abs(t - from);
      const step = now => {
        p = dur ? lerp(from, t, clamp((now - t0) / dur)) : t;
        render();
        if (p !== t) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }

    // Only crossing the trigger line acts, so the button's choice holds until the visitor scrolls across it.
    function onScroll() {
      const b = scrollY > SCROLL_TRIGGER;
      if (b !== below) { below = b; go(b ? 1 : 0); }
    }
    toggle.current = () => go(target ? 0 : 1);

    setDigital(target === 1);
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    document.fonts.ready.then(measure);
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      ro.disconnect();
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(anim);
    };
  }, []);

  return (
    <section id="top" className="hero">
      <div className="hero-inner">
        <div className="hero-stage" ref={stage}>
          {/* The paper is decoration; the app card below carries the same facts for screen readers. */}
          <div className="paper" aria-hidden="true">
            <div className="sheet">
              <span className="staple deco" />
              <div className="form-head deco"><span className="form-title">Developer information sheet</span><small>Form DIS-01<br />Rev. 2026</small></div>
              <span className="lab deco">1. Full name (print one letter per box)</span>
              <div className="boxes" data-k="name" style={{ '--n': NAME.length }}>{[...NAME.toUpperCase()].map((c, i) => <span key={i}>{c.trim()}</span>)}</div>
              <span className="lab deco">2. Present position</span>
              <span className="hand" data-k="role">Software Development Intern</span>
              <span className="lab deco">3. School / course / year</span>
              <span className="hand" data-k="school">New Era University · BS Computer Science · 2027</span>
              <div className="form-cols">
                <div>
                  <span className="lab deco">4. Main stack (check all that apply)</span>
                  <div className="checks" data-k="stack">{STACK.map(t => <span key={t}><i>✓</i>{t}</span>)}</div>
                </div>
                <div>
                  <span className="lab deco">5. Open to</span>
                  <div className="checks" data-k="open">{OPEN.map(t => <span key={t}><i>✓</i>{t}</span>)}</div>
                </div>
              </div>
              <div className="sig deco">
                <span><svg viewBox="0 0 120 30"><path d="M2 22c8-14 14-18 16-12s-6 14 2 10 10-16 16-12-2 12 6 9 8-10 14-8 4 8 12 5 12-8 20-6 10 4 26 2" /></svg></span>
                Signature
              </div>
              <div className="office deco">For office use only</div>
              <div className="stamp deco">OPEN<br />TO WORK</div>
            </div>
          </div>

          <div className="app">
            <div className="app-card">
              <div className="app-bar" aria-hidden="true"><i /><i /><i /><span>profile.app/sean</span></div>
              <div className="app-body">
                <div className="app-head">
                  <span className="avatar" aria-hidden="true">SO</span>
                  <div>
                    <p className="app-k">Developer profile <span className="live">Available</span></p>
                    <h1 data-k="name">{NAME}</h1>
                    <p className="pill" data-k="role">Software Development Intern</p>
                  </div>
                </div>
                <div className="app-field">
                  <p className="app-k">School</p>
                  <p data-k="school">New Era University · BS Computer Science, 2027</p>
                </div>
                <div className="app-field">
                  <p className="app-k">Stack</p>
                  <ul className="app-chips" data-k="stack">{STACK.map(t => <li key={t}>{t}</li>)}</ul>
                </div>
                <div className="app-field">
                  <p className="app-k">Open to</p>
                  <ul className="toggles" data-k="open">{OPEN.map(t => <li key={t}>{t}</li>)}</ul>
                </div>
              </div>
              <p className="app-foot" aria-hidden="true">Digitized from Form DIS-01 · synced just now</p>
            </div>
          </div>
        </div>

        <div className="hero-foot">
          <p className="hero-lead">I build web and mobile apps that turn paper processes into working software.</p>
          <p className="hero-cta">
            <a className="btn" href="#projects">View projects</a>
            <a className="btn ghost" {...RESUME}>Résumé <span aria-hidden="true">↓</span></a>
            <button className="btn ghost" type="button" aria-pressed={digital} onClick={() => toggle.current()}>
              {digital ? 'Back to paper' : 'Digitize'}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
