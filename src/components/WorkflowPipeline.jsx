import { useEffect, useId, useRef, useState } from 'react';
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

const STEP_MS = 5200;

function CpuFrame() {
  const id = useId();
  return (
    <svg className="gx-core__hardware" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'metal'} x2=".86" y2="1">
          <stop stopColor="#657482" /><stop offset=".23" stopColor="#26343e" />
          <stop offset=".57" stopColor="#101820" /><stop offset="1" stopColor="#3d4e5b" />
        </linearGradient>
        <linearGradient id={id + 'ridge'} x1=".24" y1="0" x2=".8" y2="1">
          <stop stopColor="#3d5762" /><stop offset=".48" stopColor="#12212a" /><stop offset="1" stopColor="#1b313b" />
        </linearGradient>
        <linearGradient id={id + 'screen'} x2=".7" y2="1">
          <stop stopColor="#fbfdff" /><stop offset=".94" stopColor="#d4e9ef" />
        </linearGradient>
        <pattern id={id + 'grain'} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" stroke="#ffffff" opacity=".10" strokeWidth=".55" />
        </pattern>
      </defs>
      <path d="M27 8H78l6 5h38l7-5h44l19 19v146l-18 19h-48l-7-5H83l-6 5H27L8 173V27Z" fill="#0a141e" transform="translate(0 3)" />
      <path d="M27 8H78l6 5h38l7-5h44l19 19v146l-18 19h-48l-7-5H83l-6 5H27L8 173V27Z" fill={'url(#' + id + 'metal)'} stroke="#65808d" strokeOpacity=".7" />
      <path d="M30 16H75l7 6h44l8-6h35l15 15v138l-15 15h-38l-8-6H81l-6 6H32l-16-16V31Z" fill={'url(#' + id + 'ridge)'} stroke="#0b171e" strokeWidth="2" />
      <path d="M30 16H75l7 6h44l8-6h35l15 15v138l-15 15h-38l-8-6H81l-6 6H32l-16-16V31Z" fill={'url(#' + id + 'grain)'} />
      <path d="M39 30h122l11 11v118l-11 11H39l-11-11V41Z" fill="#101b25" stroke="#5c7883" strokeOpacity=".7" strokeWidth="2" />
      <path d="M45 39h110l8 8v106l-8 8H45l-8-8V47Z" fill={'url(#' + id + 'screen)'} stroke="#a1b6c1" strokeWidth="1.5" />
      <path className="gx-core__light" d="M22 47V34l13-13h20m94 0h14l15 15v16M22 153v12l12 13h17m99 0h14l14-14v-12M20 74v17m0 19v17m160-53v17m0 19v17" />
      {[52, 100, 148].map(y => <g key={y}><rect x="0" y={y - 3} width="12" height="6" rx="2" className="gx-core__port" /><rect x="188" y={y - 3} width="12" height="6" rx="2" className="gx-core__port" /></g>)}
      {[[28, 29], [171, 29], [28, 171], [171, 171]].map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r="2" fill="#0f1b23" stroke="#59717e" />)}
    </svg>
  );
}

function StageFrame() {
  return (
    <svg className="gx-stage__frame" viewBox="0 0 320 86" preserveAspectRatio="none" aria-hidden="true">
      <path className="gx-stage__strip" d="M24 14l9-8h6l-9 8Zm10 0 9-8h6l-9 8Zm10 0 9-8h6l-9 8Zm10 0 9-8h6l-9 8Zm10 0 9-8h6l-9 8Zm11 0 9-8h39l-10 8Z" />
      <path className="gx-stage__edge" d="M3 23l9-9h101l10-8h184l10 10v48l-10 10h-85l-8 8H14L3 71Z" />
      <path className="gx-stage__inlay" d="M7 25l7-7h100l11-8h180l8 8v44l-8 8h-85l-8 8H16l-9-9Z" />
      <path className="gx-stage__strip" d="M206 82l9-8h14l-8 8Z" />
    </svg>
  );
}

function makeCircuit(map, button, core, index) {
  const left = index < 3;
  const fromX = (left ? button.right : button.left) - map.left;
  const fromY = button.top + button.height / 2 - map.top;
  const toX = (left ? core.left : core.right) - map.left;
  const toY = core.top + core.height * [.26, .5, .74][index % 3] - map.top;
  const delta = toX - fromX;
  const start = fromX + delta * .21, end = fromX + delta * .78;
  const turn = Math.min(Math.abs(delta) * .18, Math.abs(toY - fromY)) * Math.sign(delta);
  return 'M' + fromX + ' ' + fromY + 'H' + start + 'L' + (start + turn) + ' ' + toY + 'H' + end + 'H' + toX;
}

export default function WorkflowPipeline() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef(null);
  const diagram = useRef(null);
  const [wires, setWires] = useState({ width: 1, height: 1, paths: [] });

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { if (motion.matches) setAuto(false); };
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!auto || hovered || !inView) return undefined;
    const timer = setTimeout(() => setActive(i => (i + 1) % STAGES.length), STEP_MS);
    return () => clearTimeout(timer);
  }, [active, auto, hovered, inView]);

  useEffect(() => {
    const map = diagram.current;
    if (!map) return undefined;
    let frame = 0;
    const recalc = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const core = map.querySelector('.gx-core').getBoundingClientRect();
        const bounds = map.getBoundingClientRect();
        if (!core.width || !bounds.width) return;
        const paths = Array.from(map.querySelectorAll('[data-gx-stage]'), (el, i) => makeCircuit(bounds, el.getBoundingClientRect(), core, i));
        setWires({ width: bounds.width, height: bounds.height, paths });
      });
    };
    const ro = new ResizeObserver(recalc);
    ro.observe(map);
    map.querySelectorAll('[data-gx-stage], .gx-core').forEach(el => ro.observe(el));
    recalc();
    return () => { cancelAnimationFrame(frame); ro.disconnect(); };
  }, []);

  const stage = STAGES[active];
  const step = '0' + (active + 1);
  return (
    <div className="gx-workflow" ref={ref} data-running={auto && !hovered && inView} data-signal={inView}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="gx-workflow__bar">
        <span className="mono-label"><span className="gx-status-dot" aria-hidden="true" /> Delivery pipeline</span>
        <button type="button" className="gx-workflow__toggle" onClick={() => setAuto(v => !v)}>
          {auto ? 'Pause autoplay' : 'Start autoplay'}
        </button>
      </div>
      <div className="gx-workflow__map" ref={diagram}>
        <svg className="gx-workflow__traces" viewBox={'0 0 ' + wires.width + ' ' + wires.height} preserveAspectRatio="none" aria-hidden="true">
          {wires.paths.map((path, i) => (
            <g key={i} data-active={i === active} data-complete={i < active}>
              <path d={path} className="gx-trace-bed" />
              <path d={path} className="gx-trace" />
              <path d={path} className="gx-trace-pulse" pathLength="100" />
            </g>
          ))}
        </svg>
        {STAGES.map((s, i) => (
          <button type="button" key={s.title} data-gx-stage={i} className="gx-stage" style={{ gridArea: 'step' + i }}
            onClick={() => { setAuto(false); setActive(i); }}
            aria-controls="workflow-stage-detail"
            aria-pressed={i === active}>
            <StageFrame />
            <span className="gx-stage__icon"><Icon name={s.icon} size={19} /></span>
            <span className="gx-stage__label"><small>Stage 0{i + 1}</small><strong>{s.title}</strong></span>
          </button>
        ))}
        <div className="gx-core" aria-hidden="true">
          <CpuFrame />
          <div className="gx-core__screen"><Icon name={stage.icon} size={27} /><span>{step} / 06</span></div>
        </div>
      </div>
      <div className="gx-workflow__detail" id="workflow-stage-detail">
        <div className="gx-workflow__detail-content" key={active}>
          <span className="eyebrow">Stage {step} / {stage.short}</span>
          <h3>{stage.title}</h3>
          <p>{stage.desc}</p>
          <div className="gx-workflow__columns">
            <div>
              <span className="mono-label">Outputs</span>
              <ul>{stage.output.map(output => <li key={output}><Icon name="check" size={14} />{output}</li>)}</ul>
            </div>
            <div>
              <span className="mono-label">Tooling</span>
              <div className="chip-row">{stage.tools.map(tool => <span className="chip" key={tool}>{tool}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
