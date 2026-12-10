
import { useEffect, useRef, useState } from 'react';

const systems = [
  { name: 'Applications', tools: 'React / Next.js / Android', detail: 'The web and mobile interfaces people use. I build the product and the admin tools that run it.' },
  { name: 'Backend', tools: 'Node.js / MongoDB / Redis', detail: 'APIs, data and real-time features that connect the interface to the rest of the system.' },
  { name: 'Blockchain', tools: 'Solidity / EVM', detail: 'Smart contracts and the application flows that connect users to them.' },
];

const phases = [
  { name: 'Model', tools: 'MongoDB / Redis', text: 'Define the entities, relationships and state before building screens.' },
  { name: 'Connect', tools: 'Node.js / Solidity', text: 'Connect data, product rules and smart contracts through APIs.' },
  { name: 'Build', tools: 'React / Next.js / Android', text: 'Build the interfaces that turn those systems into usable products.' },
  { name: 'Ship', tools: 'Docker / AWS / GitHub Actions', text: 'Package and deploy the application so it can be released and maintained.' },
];

function useVisibleMotion() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, visible];
}

const polar = (r, a) => {
  const rad = a * Math.PI / 180;
  return [260 + r * Math.cos(rad), 260 + r * Math.sin(rad)];
};

function arc(r, from, to) {
  return 'M' + polar(r, from).join(' ') + 'A' + r + ' ' + r + ' 0 ' + (to - from > 180 ? 1 : 0) + ' 1 ' + polar(r, to).join(' ');
}

const ticks = Array.from({ length: 96 }, (_, i) => {
  const angle = i * 3.75;
  return 'M' + polar(i % 8 === 0 ? 217 : 225, angle).join(' ') + 'L' + polar(231, angle).join(' ');
}).join('');

const traces = Array.from({ length: 48 }, (_, i) => {
  const start = (i * 31.3) % 360, r = 50 + (i % 8) * 19;
  const a = polar(r, start), b = polar(r, start + 11 + i % 8);
  const c = polar(r + 6 + i % 7, start + 14 + i % 8);
  return { path: 'M' + a.join(' ') + 'L' + b.join(' ') + 'L' + c.join(' '), x: c[0], y: c[1] };
});

const orbitGroups = [
  { r: 179, from: -74, to: 25, node: -25 },
  { r: 150, from: 56, to: 154, node: 105 },
  { r: 190, from: 166, to: 268, node: 219 },
];

export function SystemsCore() {
  const [active, setActive] = useState(0);
  const [ref, visible] = useVisibleMotion();
  const system = systems[active];
  return (
    <section id="systems" className="tech-scene tech-core" data-running={visible} ref={ref} aria-labelledby="systems-heading">
      <div className="tech-scene__inner tech-scene__grid">
        <div className="tech-scene__copy">
          <span className="tech-kicker">01 / Systems core</span>
          <h2 id="systems-heading">What powers<br />the product.</h2>
          <p>From the screen to the server to the chain. Pick a layer to see what it does.</p>
          <div className="tech-choices" role="group" aria-label="Product system layers">
            {systems.map((entry, i) => (
              <button key={entry.name} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>
                <span aria-hidden="true">0{i + 1}</span>{entry.name}
              </button>
            ))}
          </div>
          <div className="tech-readout" aria-live="polite">
            <strong>{system.tools}</strong>
            <p>{system.detail}</p>
          </div>
        </div>
        <div className="tech-core__visual" aria-hidden="true">
          <svg className="tech-orb" viewBox="0 0 520 520" focusable="false">
            <defs>
              <radialGradient id="tech-core-glow">
                <stop stopColor="currentColor" stopOpacity=".33" />
                <stop offset=".55" stopColor="currentColor" stopOpacity=".08" />
                <stop offset="1" stopColor="currentColor" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="260" cy="260" r="249" fill="url(#tech-core-glow)" stroke="none" />
            <path className="tech-orb__cross" d="M260 11v498M11 260h498M42 42h28m-28 0v28m436-28h-28m28 0v28M42 478h28m-28 0v-28m436 28h-28m28 0v-28" />
            <circle className="tech-orb__fine" cx="260" cy="260" r="236" />
            <path className="tech-orb__ticks" d={ticks} />
            <g className="tech-orb__rotor">
              <path className="tech-orb__bright" d={arc(217, -78, -14) + arc(217, 19, 105) + arc(217, 123, 180) + arc(217, 201, 259)} />
              <path className="tech-orb__fine" d={arc(209, 11, 115) + arc(209, 168, 305) + arc(200, 32, 155) + arc(200, 206, 331)} />
            </g>
            <g className="tech-orb__mesh">
              {[58, 112, 164].map((x, i) => <ellipse key={x} cx="260" cy="260" rx={x} ry="182" transform={'rotate(' + (24 + i * 18) + ' 260 260)'} />)}
              {[42, 82, 118].map((y, i) => <ellipse key={y} cx="260" cy="260" rx="182" ry={y} transform={'rotate(' + (-22 + i * 20) + ' 260 260)'} />)}
            </g>
            <g className="tech-orb__circuits">
              {traces.map(({ path, x, y }, i) => <g key={i}><path d={path} />{i % 3 === 0 && <circle cx={x} cy={y} r="1.7" />}</g>)}
            </g>
            <g className="tech-orb__scanner">
              <path d={arc(197, -51, -12)} />
              <path d="M260 260 386 111 450 208Z" fill="currentColor" fillOpacity=".06" strokeWidth=".5" />
              <path d="M260 260 450 208" />
            </g>
            {orbitGroups.map(({ r, from, to, node }, i) => {
              const [x,y] = polar(r, node);
              return (
                <g key={i} className="tech-orb__channel" data-active={i === active}>
                  <path d={arc(r, from, to)} />
                  <circle cx={x} cy={y} r="6" />
                  <circle cx={x} cy={y} r="2.1" fill="currentColor" />
                </g>
              );
            })}
            <g className="tech-orb__core">
              <circle cx="260" cy="260" r="47" />
              <circle cx="260" cy="260" r="38" strokeDasharray="2 4" />
              <circle cx="260" cy="260" r="27" />
              <path d={arc(52, 23, 96) + arc(52, 191, 295)} />
              <path d="m246 260 14-14 14 14-14 14z" fill="currentColor" fillOpacity=".3" />
              <circle cx="260" cy="260" r="5" fill="currentColor" />
            </g>
          </svg>
          <span className="tech-core__label">LAYER 0{active + 1} / 03</span>
        </div>
      </div>
    </section>
  );
}

export function LocationScene() {
  const [ref, visible] = useVisibleMotion();
  return (
    <section id="base" className="tech-scene tech-location" ref={ref} data-running={visible} aria-labelledby="base-heading">
      <div className="tech-scene__inner tech-scene__grid">
        <div className="tech-scene__copy">
          <span className="tech-kicker">02 / Base station</span>
          <h2 id="base-heading">Agra, India.</h2>
          <p>Home of the Taj Mahal. I build from here and work with teams remotely.</p>
          <div className="tech-location__tags"><span>India Standard Time</span><span>Remote collaboration</span></div>
        </div>
        <figure className="tech-location__blueprint">
          <svg viewBox="0 0 520 310" aria-hidden="true" focusable="false">
            <defs><pattern id="agra-plan-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" strokeOpacity=".17" /></pattern></defs>
            <rect x="15" y="15" width="490" height="278" fill="url(#agra-plan-grid)" />
            <path className="tech-location__guides" d="M20 248h480M260 21v267M44 63h107l28 24m158 16 36-40h97M20 267h480M70 267v10m380-10v10" />
            <path className="tech-location__structure" d="M52 248h416m-398 0v-91h28v91m-30-91v-13h32v13m-29-13 13-20 13 20m325 104v-91h28v91m-30-91v-13h32v13m-29-13 13-20 13 20M131 247v-78h44v78m170 0v-78h44v78m-261-78q25-42 50 0m164 0q25-42 50 0M174 248v-96h172v96m-176-96h180m-148 0v-16q-8-21 10-46 15-19 48-37 33 18 48 37 18 25 10 46v16m-58-99V36m-23 211v-45q0-18 23-33 23 15 23 33v45m-94-44v-25q0-10 12-18 12 8 12 18v25zm118 0v-25q0-10 12-18 12 8 12 18v25z" />
            <path className="tech-location__trace" pathLength="1" d="M260 36V22h200l25 25v173l-29 29H260" />
            <circle cx="260" cy="36" r="3" />
            <circle cx="260" cy="249" r="3" />
          </svg>
          <figcaption>TAJ MAHAL / AGRA <span>BASE STATION</span></figcaption>
        </figure>
      </div>
    </section>
  );
}

export function BuildPipeline() {
  const [active, setActive] = useState(0);
  const [ref, visible] = useVisibleMotion();
  return (
    <section id="process" className="tech-scene tech-pipeline" ref={ref} data-running={visible} aria-labelledby="process-heading">
      <div className="tech-scene__inner">
        <span className="tech-kicker">03 / Build pipeline</span>
        <h2 id="process-heading">From data model to deployment.</h2>
        <p className="tech-pipeline__intro">The route a feature takes from design to production.</p>
        <div className="tech-pipeline__steps" role="group" aria-label="Development steps">
          {phases.map((phase, i) => (
            <button key={phase.name} className="tech-pipeline__step" type="button"
              aria-pressed={active === i} onClick={() => setActive(i)}>
              <span className="tech-pipeline__index">0{i + 1}</span>
              <strong>{phase.name}</strong>
              <span>{phase.tools}</span>
            </button>
          ))}
        </div>
        <div className="tech-pipeline__status" aria-live="polite">
          <span>0{active + 1} / {phases[active].name}</span>
          <p>{phases[active].text}</p>
        </div>
      </div>
    </section>
  );
}
