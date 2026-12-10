import { useEffect } from 'react';
import Icon from '../components/Icon';
import CtaBanner from '../components/CtaBanner';
import WorkflowPipeline from '../components/WorkflowPipeline';
import ArchitectureFlow from '../components/ArchitectureFlow';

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

export default function Services() {
  useEffect(() => {
    if (window.location.hash !== '#platform-architecture') return;
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById('platform-architecture');
      if (!section) return;
      if (window.__lenis) window.__lenis.scrollTo(section, { offset: -84, immediate: true, force: true });
      else section.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <>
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

      <section className="section section-tight">
        <div className="container">
          <div className="service-grid" data-stagger>
            {SERVICES.map((s) => (
              <div className="service-card glass spot" key={s.title}>
                <span className="skill-icon"><Icon name={s.icon} size={20} /></span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <div className="chip-row">{s.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head center">
            <div>
              <span className="eyebrow">How I work</span>
              <h2>From idea to production, in six stages</h2>
              <p>The delivery pipeline I run on every platform. Hover to pause, or click a stage.</p>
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

      <section className="section">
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
              <div className={`engage-card glass${e.highlight ? ' is-highlight' : ''}`} key={e.title}>
                {e.highlight && <span className="engage-badge">Most common</span>}
                <h3>{e.title}</h3>
                <p>{e.desc}</p>
                <ul>
                  {e.points.map((p) => <li key={p}><Icon name="check" size={15} />{p}</li>)}
                </ul>
              </div>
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
    </>
  );
}
