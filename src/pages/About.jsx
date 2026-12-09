import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import CtaBanner from '../components/CtaBanner';
import Counter from '../components/Counter';
import { SOCIALS } from '../data/profile';
import { EXPERIENCE, TECH_STACK } from '../data/about';
import './about-work.css';

const FACTS = [
  { k: 'Role', v: 'Full Stack & Blockchain Developer' },
  { k: 'Company', v: 'Kriti Digital Solutions' },
  { k: 'Based in', v: 'Agra, India (IST)' },
  { k: 'Domains', v: 'FinTech · OTT · Commerce · PropTech' },
];

const STATS = [
  { target: 7, suffix: '', label: 'Live platforms shipped' },
  { target: 1.8, suffix: 'L+', decimals: 1, label: 'Play Store installs' },
  { target: 20, suffix: '+', label: 'Web, app & admin surfaces' },
  { target: 3, suffix: '+ yrs', label: 'Building in production' },
];

const PRINCIPLES = [
  { icon: 'layers', title: 'Architecture first', desc: 'A good data model and clear boundaries save months later. I design before I build.' },
  { icon: 'shield', title: 'Secure by default', desc: "Money, user data and contracts don't get second chances. Security is part of the design, not a final pass." },
  { icon: 'activity', title: 'Built to operate', desc: "Shipping isn't the finish line. I build in logs, alerts and runbooks so the system stays healthy." },
  { icon: 'message', title: 'Plain communication', desc: 'Clear trade-offs, honest timelines and written decisions that anyone on the team can follow.' },
];

const LEARNING = [
  { icon: 'hexagon', title: 'Blockchain Technology', desc: 'Advanced Solidity patterns, DeFi protocols, smart contract security and auditing.' },
  { icon: 'bot', title: 'Agentic AI', desc: 'LLM agents, tool calling and multi-step autonomous workflows.' },
];

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container about-hero">
          <div>
            <span className="eyebrow reveal">About</span>
            <h1 className="reveal">I build complete products, not just features.</h1>
            <p className="lead reveal">
              I'm Deepak Kumar, a full-stack and blockchain developer based in Agra. I work as a Back End Developer at
              Kriti Digital Solutions, building APIs, smart contracts and the web and cloud systems around them.
            </p>
            <p className="lead reveal">
              My work spans FinTech and on-chain investment, OTT and multi-vendor commerce. I focus on how data flows,
              where a system can fail, and what it takes to keep it running in production.
            </p>
            <div className="hero-actions reveal">
              <Link to="/contact" className="btn btn-primary">Work with me <Icon name="arrow-right" size={16} /></Link>
              {SOCIALS.slice(0, 2).map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <Icon name={s.icon} size={16} /> {s.label}
                </a>
              ))}
            </div>
          </div>
          <aside className="profile-card glass reveal">
            <div className="profile-head">
              <Logo size={56} className="profile-avatar" />
              <div>
                <strong>Deepak Kumar</strong>
                <span className="status"><span className="status-dot" /> Open to select projects</span>
              </div>
            </div>
            <dl>
              {FACTS.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="stats glass" data-stagger>
            {STATS.map((st) => (
              <div className="stat" key={st.label}>
                <strong><Counter target={st.target} suffix={st.suffix} decimals={st.decimals} /></strong>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Experience</span>
              <h2>Where I've been building</h2>
            </div>
          </div>
          <ol className="about-experience">
            {EXPERIENCE.map(e => (
              <li className="about-experience__row" key={e.role}>
                <p className="about-experience__period">{e.period}</p>
                <div>
                  <div className="about-experience__title">
                    <h3>{e.role}</h3>
                    {e.current && <span className="chip about-experience__current">Current</span>}
                  </div>
                  <p className="about-experience__org">{e.org} · {e.type}</p>
                  <p className="about-experience__meta">{e.location} · {e.arrangement}</p>
                  <p className="about-experience__description">{e.description}</p>
                  <ul className="chip-row" aria-label="Role skills">
                    {e.tools.map(tool => <li className="chip" key={tool}>{tool}</li>)}
                  </ul>
                  {e.projects && (
                    <details className="about-experience__details">
                      <summary>Selected projects</summary>
                      <ul>{e.projects.map(project => <li key={project}>{project}</li>)}</ul>
                    </details>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Capabilities</span>
              <h2>Tech stack</h2>
              <p>The tools I use to build, ship and operate products.</p>
            </div>
          </div>
          <dl className="about-stack">
            {TECH_STACK.map(group => (
              <div className="about-stack__row" key={group.label}>
                <dt><Icon name={group.icon} size={16} />{group.label}</dt>
                <dd><ul className="chip-row">
                  {group.tools.map(tool => <li className="chip" key={tool}>{tool}</li>)}
                </ul></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">How I think</span>
              <h2>Engineering principles</h2>
            </div>
          </div>
          <div className="included-grid" data-stagger>
            {PRINCIPLES.map((p) => (
              <div className="included" key={p.title}>
                <span className="included-icon"><Icon name={p.icon} size={18} /></span>
                <div>
                  <h4>{p.title}</h4>
                  <p>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Currently learning</span>
              <h2>What I'm going deeper on</h2>
            </div>
          </div>
          <div className="learning-grid" data-stagger>
            {LEARNING.map((l) => (
              <div className="skill-card glass spot" key={l.title}>
                <span className="skill-icon"><Icon name={l.icon} size={20} /></span>
                <h3>{l.title}</h3>
                <p>{l.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
