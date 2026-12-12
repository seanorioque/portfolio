import { useEffect, useId, useRef, useState } from 'react';
import Reveal from './Reveal.jsx';
import projects from './projects.json';
import { EMAIL, RESUME, LINKEDIN, GITHUB, SKILLS } from './site.js';

const CHIPS = ['help', 'projects', 'skills', 'resume', 'contact'];
const num = i => String(i + 1).padStart(2, '0');

// Scroll the page to a section; html's scroll-behavior makes it smooth unless reduced motion is on.
const goTo = id => document.getElementById(id)?.scrollIntoView({ block: 'start' });

const Whoami = () => <>
  <p className="out">sean_orioque</p>
  <dl>
    <dt>role</dt><dd>CS student · SWE intern</dd>
    <dt>school</dt><dd>New Era University, 2027</dd>
    <dt>based</dt><dd>Philippines</dd>
    <dt>stack</dt><dd>React · TS · Flutter · Laravel</dd>
    <dt>open_to</dt><dd>dev &amp; data roles</dd>
  </dl>
</>;

const COMMANDS = {
  help: {
    about: 'list commands',
    run: () => <dl>{Object.entries(COMMANDS).map(([name, c]) => <Row key={name} k={name} v={c.about} />)}</dl>,
  },
  whoami: { about: 'who I am', run: () => <Whoami /> },
  projects: {
    about: 'list projects',
    run: () => {
      goTo('projects');
      return <>
        <dl>{projects.map((p, i) => <Row key={p.title} k={num(i)} v={p.title} />)}</dl>
        <p className="muted">→ scrolled to Projects</p>
      </>;
    },
  },
  skills: {
    about: 'skill groups',
    run: () => {
      goTo('skills');
      return <>
        <dl>{SKILLS.map(([group, items]) => (
          <Row key={group} k={group.toLowerCase()} v={items.slice(0, 3).join(', ') + (items.length > 3 ? ` +${items.length - 3}` : '')} />
        ))}</dl>
        <p className="muted">→ scrolled to Skills</p>
      </>;
    },
  },
  resume: {
    about: 'download résumé PDF',
    run: () => {
      Object.assign(document.createElement('a'), RESUME).click();
      return <p>Downloading {RESUME.download}…</p>;
    },
  },
  contact: {
    about: 'how to reach me',
    run: () => {
      goTo('contact');
      return <>
        <dl>
          <Row k="email" v={<a href={`mailto:${EMAIL}`}>{EMAIL}</a>} />
          <Row k="linkedin" v={<a href={LINKEDIN} target="_blank" rel="noopener">/in/seanorioque</a>} />
          <Row k="github" v={<a href={GITHUB} target="_blank" rel="noopener">@seanorioque</a>} />
        </dl>
        <p className="muted">→ scrolled to Contact</p>
      </>;
    },
  },
  clear: { about: 'clear the screen' },
};

function Row({ k, v }) {
  return <><dt>{k}</dt><dd>{v}</dd></>;
}

export default function Terminal() {
  // The starting state is the original "whoami" card.
  const [entries, setEntries] = useState([{ id: 0, cmd: 'whoami', out: <Whoami /> }]);
  const [value, setValue] = useState('');
  const history = useRef([]);
  const cursor = useRef(0); // position in history while browsing with the arrow keys
  const nextId = useRef(1);
  const bodyRef = useRef(null);
  const mounted = useRef(false);
  const inputId = useId();

  // Keep the newest output in view by scrolling inside the card only, never the page.
  useEffect(() => {
    if (mounted.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    mounted.current = true;
  }, [entries]);

  function run(raw) {
    const cmd = raw.trim();
    if (cmd) history.current.push(cmd);
    cursor.current = history.current.length;
    setValue('');
    const name = cmd.toLowerCase();
    if (name === 'clear') return setEntries([]);
    const out = !cmd ? null
      : COMMANDS[name]?.run ? COMMANDS[name].run()
      : <p>command not found, type "help"</p>;
    setEntries(e => [...e, { id: nextId.current++, cmd, out }]);
  }

  function onKeyDown(e) {
    const h = history.current;
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      cursor.current = Math.max(0, cursor.current - 1);
      setValue(h[cursor.current]);
    } else if (e.key === 'ArrowDown' && h.length) {
      e.preventDefault();
      cursor.current = Math.min(h.length, cursor.current + 1);
      setValue(h[cursor.current] ?? '');
    }
  }

  return (
    <Reveal as="section" className="term" aria-label="Interactive terminal">
      <div className="term-bar" aria-hidden="true"><span></span><span></span><span></span></div>
      <div className="term-body" ref={bodyRef}>
        {/* role="log" announces each new command and its output to screen readers. */}
        <div role="log" aria-label="Terminal output">
          {entries.map(({ id, cmd, out }) => (
            <div className="term-entry" key={id}>
              <p><span className="prompt" aria-hidden="true">$ </span>{cmd}</p>
              {out}
            </div>
          ))}
        </div>
        <form className="term-line" onSubmit={e => { e.preventDefault(); run(value); }}>
          <label className="prompt" htmlFor={inputId}><span aria-hidden="true">$</span><span className="visually-hidden">Type a command</span></label>
          <input id={inputId} className="term-input" value={value} onChange={e => setValue(e.target.value)} onKeyDown={onKeyDown}
            placeholder='type "help"' autoComplete="off" autoCapitalize="off" spellCheck="false" enterKeyHint="go" />
        </form>
      </div>
      <div className="term-chips" role="group" aria-label="Run a command">
        {CHIPS.map(c => <button key={c} type="button" className="chip" onClick={() => run(c)}>{c}</button>)}
      </div>
    </Reveal>
  );
}
