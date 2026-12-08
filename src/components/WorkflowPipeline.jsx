import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

const STAGES = [
  {
    icon: 'search',
    title: 'Discover',
    short: 'Scope & plan',
    desc: 'Break the product into user flows, roles and risks. Agree on the milestones before writing code.',
    output: ['Feature map', 'User roles', 'Milestone plan'],
    tools: ['Notion', 'Figma'],
  },
  {
    icon: 'layers',
    title: 'Architect',
    short: 'System design',
    desc: 'Design the data model, API contracts, contract interfaces and the infrastructure the product will run on.',
    output: ['DB schema', 'API contract', 'Infra plan'],
    tools: ['MongoDB', 'OpenAPI', 'Solidity'],
  },
  {
    icon: 'server',
    title: 'Build Core',
    short: 'Backend & chain',
    desc: 'Implement services, auth, payments, real-time events and smart contracts, with security in from the start.',
    output: ['REST + Socket APIs', 'Smart contracts', 'Payment flows'],
    tools: ['Node.js', 'Express', 'Redis', 'Foundry'],
  },
  {
    icon: 'layout',
    title: 'Build Clients',
    short: 'Web, app & admin',
    desc: 'Ship the customer web app and admin panel, and integrate the APIs into the Android apps.',
    output: ['Web app', 'Admin panel', 'App integration'],
    tools: ['React', 'Next.js', 'Tailwind'],
  },
  {
    icon: 'shield',
    title: 'Test & Harden',
    short: 'Quality gates',
    desc: 'Contract tests, API tests and load checks. Review access control, rate limits and on-chain edge cases.',
    output: ['Test suites', 'Security review', 'Load checks'],
    tools: ['Foundry', 'Postman', 'Jest'],
  },
  {
    icon: 'rocket',
    title: 'Ship & Scale',
    short: 'Deploy & operate',
    desc: 'CI/CD to containerised cloud infrastructure with monitoring, backups and a clear runbook.',
    output: ['CI/CD pipeline', 'Monitoring', 'Runbook'],
    tools: ['Docker', 'AWS', 'Nginx', 'GitHub Actions'],
  },
];

const STEP_MS = 3400;

export default function WorkflowPipeline() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % STAGES.length), STEP_MS);
    return () => clearTimeout(t);
  }, [active, paused, inView]);

  const stage = STAGES[active];
  const progress = (active / (STAGES.length - 1)) * 100;

  return (
    <div
      className="pipeline"
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="pipeline-track" style={{ '--progress': `${progress}%` }}>
        <div className="pipeline-rail"><span className="pipeline-fill" /><span className="pipeline-packet" /></div>
        {STAGES.map((s, i) => (
          <button
            type="button"
            key={s.title}
            className={`pipeline-node${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
            onClick={() => setActive(i)}
            aria-pressed={i === active}
          >
            <span className="pipeline-dot">
              <Icon name={i < active ? 'check' : s.icon} size={18} />
            </span>
            <span className="pipeline-label">
              <small>0{i + 1}</small>
              {s.title}
            </span>
          </button>
        ))}
      </div>

      <div className="pipeline-detail glass" key={active}>
        <div className="pipeline-detail-head">
          <span className="pipeline-detail-icon"><Icon name={stage.icon} size={22} /></span>
          <div>
            <span className="eyebrow">Stage 0{active + 1} · {stage.short}</span>
            <h3>{stage.title}</h3>
          </div>
          <span className="pipeline-timer" style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused || !inView ? 'paused' : 'running' }} />
        </div>
        <p>{stage.desc}</p>
        <div className="pipeline-cols">
          <div>
            <span className="mono-label">Outputs</span>
            <ul>{stage.output.map((o) => <li key={o}><Icon name="check" size={14} />{o}</li>)}</ul>
          </div>
          <div>
            <span className="mono-label">Tooling</span>
            <div className="chip-row">{stage.tools.map((t) => <span className="chip" key={t}>{t}</span>)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
