import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import CtaBanner from '../components/CtaBanner';
import SkillsGrid from '../components/SkillsGrid';
import Counter from '../components/Counter';
import { SOCIALS } from '../data/profile';

const FACTS = [
  { k: 'Role', v: 'Full Stack & Blockchain Developer' },
  { k: 'Company', v: 'Kriti Digital Solutions' },
  { k: 'Based in', v: 'Agra, India (IST)' },
  { k: 'Domains', v: 'FinTech · OTT · Commerce · PropTech' },
];

const EXPERIENCE = [
  {
    when: 'Now',
    role: 'Full Stack & Blockchain Developer',
    org: 'Kriti Digital Solutions',
    desc: 'Own the architecture and delivery of client platforms end to end: smart contracts, Node.js backends, React web apps, admin panels and AWS deployments.',
    points: [
      'Built HorizonCapWorld: USDT investment platform with per-user forwarder contracts and an on-chain payout pool',
      'Delivered OTT backends (MirchiOTT, Roccoplay, PlayOn, CatchAndWatch) for apps with 1.8L+ combined installs',
      'Shipped Samagran (multi-vendor commerce + Pandit booking) and GharMB (real estate) with dedicated apps and admin panels',
    ],
  },
  {
    when: 'Before',
    role: 'Independent Full Stack Developer',
    org: 'Freelance',
    desc: 'Built websites, admin panels and app backends for startups and small businesses across real estate, travel, energy and fintech.',
    points: [
      'Real estate portals and apps (MetroBrix, Tocken)',
      'Business websites (EcoSun Energy, RideWaves)',
      'Real-time features with Socket.IO, including chat and matching',
    ],
  },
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
              I'm Deepak Kumar, a Full Stack and Blockchain Developer at Kriti Digital Solutions. Over 3+ years I've
              gone from building websites to owning entire platforms: the contracts, APIs, apps, admin panels and the
              cloud infrastructure that runs them.
            </p>
            <p className="lead reveal">
              My strength is the backend and the system as a whole: how data flows, where it can fail and how it
              scales. I care about clean architecture, security and software that works in production.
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
          <div className="timeline">
            {EXPERIENCE.map((e) => (
              <div className="timeline-item reveal" key={e.role}>
                <span className="timeline-when">{e.when}</span>
                <div className="timeline-card glass">
                  <h3>{e.role}</h3>
                  <span className="timeline-org"><Icon name="briefcase" size={14} /> {e.org}</span>
                  <p>{e.desc}</p>
                  <ul>
                    {e.points.map((p) => <li key={p}><Icon name="check" size={14} />{p}</li>)}
                  </ul>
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
              <span className="eyebrow">Capabilities</span>
              <h2>What I bring to a team</h2>
              <p>Hands-on across the stack, with depth in backend systems and smart contracts.</p>
            </div>
          </div>
          <SkillsGrid />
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
