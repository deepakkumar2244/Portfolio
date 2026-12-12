import { useEffect } from 'react';
import Icon from '../components/Icon';
import CtaBanner from '../components/CtaBanner';
import WorkflowPipeline from '../components/WorkflowPipeline';
import ArchitectureFlow from '../components/ArchitectureFlow';
import './services-console.css';

const SERVICES = [
  {
    icon: 'layers',
    title: 'Full Platform Builds',
    desc: 'Complete products from scratch: backend, customer web app, admin panel and Android app integration, deployed and handed over.',
    tags: ['OTT', 'Marketplaces', 'Booking', 'PropTech'],
  },
  {
    icon: 'hexagon',
    title: 'Smart Contracts & Web3',
    desc: 'Solidity contracts for deposits, payouts, staking and referrals, with Foundry tests and the dashboard and backend around them.',
    tags: ['Solidity', 'Foundry', 'OpenZeppelin', 'Ethers.js'],
  },
  {
    icon: 'server',
    title: 'Backend & API Engineering',
    desc: 'Secure, well-documented APIs with auth, role-based access, payments, real-time events and background jobs.',
    tags: ['Node.js', 'Express', 'Socket.IO', 'Redis'],
  },
  {
    icon: 'layout',
    title: 'Admin Panels & Dashboards',
    desc: 'The operations side of a product: content, users, payouts, analytics and reports that teams rely on every day.',
    tags: ['React', 'RBAC', 'Analytics', 'CMS'],
  },
  {
    icon: 'cloud',
    title: 'Cloud, DevOps & Scaling',
    desc: 'Containerised deployments on AWS with CI/CD, Nginx, SSL, CDN, monitoring and backups, set up so the product stays up.',
    tags: ['AWS', 'Docker', 'GitHub Actions', 'Cloudflare'],
  },
  {
    icon: 'link',
    title: 'Integrations & Automation',
    desc: 'Payment gateways, OTP, push notifications, WhatsApp, maps and third-party APIs, wired in with webhooks and retries.',
    tags: ['Razorpay', 'FCM', 'WhatsApp API', 'Webhooks'],
  },
];

const ENGAGEMENTS = [
  {
    title: 'Fixed-scope build',
    desc: 'A defined product or module, delivered in milestones with a demo at each one.',
    points: ['Scope and milestone plan up front', 'Milestone-based payments', '30 days of post-launch support'],
  },
  {
    title: 'Dedicated engineer',
    desc: 'Monthly engagement where I work as part of your team on an existing product.',
    points: ['Joins your repo, standups and tools', 'Features, fixes and infra work', 'Weekly progress reports'],
    highlight: true,
  },
  {
    title: 'Audit & consulting',
    desc: 'A focused review of an existing system before scaling, fundraising or launch.',
    points: ['Architecture and code review', 'Security and performance findings', 'Prioritised fix plan'],
  },
];

const INCLUDED = [
  { icon: 'git-branch', title: 'Clean, versioned code', desc: 'Readable code in your Git repo, with PRs and a commit history you can follow.' },
  { icon: 'shield', title: 'Secure by default', desc: 'Validation, rate limits, RBAC and secrets handling from day one.' },
  { icon: 'activity', title: 'Observable', desc: 'Logs, health checks and alerts, so problems surface before users report them.' },
  { icon: 'users', title: 'Clear communication', desc: 'Regular demos and written updates, with no disappearing between milestones.' },
];

function EngagementFrame() {
  return (
    <svg className="engage-console-outline" viewBox="0 0 360 245" preserveAspectRatio="none" aria-hidden="true">
      <path className="engage-console-outline__line" d="M1 9l9-8h340l9 8v223l-9 9H173l-7-7h-47l-12 10H10l-9-9Z" />
      <path className="engage-console-outline__rail" d="M9 1h105l-12 6H9l-8 7V9ZM165 234h120l9 7H173ZM1 51l4 6v47l-4-6ZM359 133l-5 6v47l5-7Z" />
      <path className="engage-console-outline__hatch" d="M124 239l6-5m2 5 6-5m2 5 6-5m2 5 6-5m2 5 6-5" />
      <path className="engage-console-outline__marks" d="M327 12h2m4 0h2m4 0h2m4 0h2" />
    </svg>
  );
}

export default function Services() {
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (!['platform-architecture', 'service-offerings', 'delivery-workflow', 'engagement-models'].includes(anchor)) return;
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(anchor);
      if (!section) return;
      if (window.__lenis) window.__lenis.scrollTo(section, { offset: -84, immediate: true, force: true });
      else section.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="services-page">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow reveal">Services</span>
          <h1 className="reveal">Engineering for products that need to work in production</h1>
          <p className="lead reveal">
            I take ownership from architecture to deployment, or join your team where you need depth in backend,
            blockchain or cloud.
          </p>
        </div>
      </section>

      <section className="section section-tight" id="service-offerings">
        <div className="container">
          <div className="service-grid" data-stagger>
            {SERVICES.map((s, index) => (
              <article className="service-card glass service-console" key={s.title}>
                <div className="service-console__head">
                  <span className="skill-icon"><Icon name={s.icon} size={20} /></span>
                  <span className="service-console__channel" aria-hidden="true">/ 0{index + 1}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <div className="chip-row">{s.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="delivery-workflow">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="eyebrow">How I work</span>
              <h2>From idea to production, in six stages</h2>
              <p>Select a stage to see what I deliver and which tools I use.</p>
            </div>
          </div>
          <div className="reveal">
            <WorkflowPipeline />
          </div>
        </div>
      </section>

      <section id="platform-architecture" className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Under the hood</span>
              <h2>How my platforms are wired</h2>
              <p>
                Explore how requests, payment events, video and on-chain deposits move through reference designs inspired by my OTT, commerce and FinTech work.
              </p>
            </div>
          </div>
          <div className="reveal">
            <ArchitectureFlow />
          </div>
        </div>
      </section>

      <section id="engagement-models" className="section">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="eyebrow">Ways to work together</span>
              <h2>Engagement models</h2>
              <p>Every system is different, so I quote per project after a short scoping call.</p>
            </div>
          </div>
          <div className="engage-grid" data-stagger>
            {ENGAGEMENTS.map((e) => (
              <article className={`engage-card glass engage-card--console${e.highlight ? ' is-highlight' : ''}`} key={e.title}>
                <EngagementFrame />
                {e.highlight && <span className="engage-badge">Most common</span>}
                <h3>{e.title}</h3>
                <p>{e.desc}</p>
                <ul>
                  {e.points.map((p) => <li key={p}><Icon name="check" size={15} />{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Standard on every project</span>
              <h2>What you can expect</h2>
            </div>
          </div>
          <div className="included-grid" data-stagger>
            {INCLUDED.map((i) => (
              <div className="included" key={i.title}>
                <span className="included-icon"><Icon name={i.icon} size={18} /></span>
                <div>
                  <h4>{i.title}</h4>
                  <p>{i.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
