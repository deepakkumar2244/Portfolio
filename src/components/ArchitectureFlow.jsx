import { useEffect, useRef, useState } from 'react';
import './architecture-flow.css';

import { ARCHITECTURE_VIEWS } from '../data/architectureViews';

const ICONS = {
  "web": "M0 2H20V15H0ZM6 19H14M10 15V19",
  "app": "M5 0H15V20H5ZM8 3H12M9 17H11",
  "admin": "M0 2H20V18H0ZM0 6H20M6 6V18M10 10H16M10 14H16",
  "edge": "M10 0L19 5V15L10 20L1 15V5ZM6 10L9 13L14 7",
  "api": "M6 4L0 10L6 16M14 4L20 10L14 16M12 2L8 18",
  "rt": "M0 11H5L8 4L12 17L15 10H20",
  "jobs": "M2 4H18M2 10H18M2 16H18M6 2V6M14 8V12M9 14V18",
  "mongo": "M2 5C2 0 18 0 18 5S2 10 2 5V15C2 20 18 20 18 15V5M2 10C2 15 18 15 18 10",
  "redis": "M1 6L10 1L19 6L10 11ZM1 10L10 15L19 10M1 14L10 19L19 14",
  "s3": "M4 16H16C21 16 21 9 16 9C16 2 6 2 5 9C0 9 0 16 4 16Z",
  "chain": "M10 1L19 10L10 19L1 10ZM10 6L14 10L10 14L6 10Z"
};
const H = 54;

function desktopTrack(a, b, width, out, input, index) {
  const x = a.x + width;
  const y = a.y + H / 2 + out;
  const endY = b.y + H / 2 + input;
  const mid = x + (b.x - x) / 2 + (index % 3 - 1) * 10;
  const turn = Math.min(Math.abs(endY - y) / 2, 19);
  const reverse = Math.sign(endY - y);
  return 'M' + x + ' ' + y + 'H' + (mid - turn) + 'L' + mid + ' ' + (y + reverse * turn) +
    'V' + (endY - reverse * turn) + 'L' + (mid + turn) + ' ' + endY + 'H' + b.x;
}

function mobileTrack(a, b, out, input, index) {
  const y = a.y + 32 + out * .45;
  const endY = b.y + 16 + input * .45;
  const rail = 19 + (index % 10) * 7;
  return 'M' + a.x + ' ' + y + 'H' + (rail + 6) + 'L' + rail + ' ' + (y + 6) +
    'V' + (endY - 6) + 'L' + (rail + 6) + ' ' + endY + 'H' + b.x;
}

function ArchitectureNodeFrame({ width }) {
  const top = 'M0 10L7 4H72l5-3H' + (width - 6) + 'L' + width + ' 7';
  const right = 'V46l-6 6H' + (width * .67) + 'l-5 2H6L0 48Z';
  return (
    <g aria-hidden="true">
      <path className="circuit-board__chip" d={top + right} />
      <path className="circuit-board__chip-inlay" d={'M3 11l6-5h64l5-3h' + (width - 87) + 'l6 6v36l-4 5'} />
      <path className="circuit-board__chip-trim" d={'M8 4h17l4-3h17l-5 3ZM' + (width * .67) + ' 52h' + (width * .33 - 6) + 'l-2 2h-' + (width * .33 - 4) + 'Z'} />
      <path className="circuit-board__chip-hatch" d={'M' + (width - 27) + ' 9l4-4m1 4 4-4m1 4 4-4'} />
    </g>
  );
}

function Board({ view, mobile = false }) {
  const width = mobile ? 222 : 192;
  const mobileHeight = 12 + 25 * view.stages.length + 59 * view.nodes.length;
  const nodes = view.stages.flatMap((_, stage) => {
    const group = view.nodes.filter(n => n.stage === stage);
    const priorNodes = view.nodes.filter(n => n.stage < stage).length;
    return group.map((n, index) => {
      const mobileTop = 10 + (stage + 1) * 25 + (priorNodes + index) * 59;
      const x = 24 + stage * (836 / (view.stages.length - 1));
      const y = 145 - (group.length - 1) * 47 + index * 94;
      return { ...n, x: mobile ? 94 : x, y: mobile ? mobileTop : y };
    });
  });
  const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
  return (
    <svg className={'circuit-board__map ' + (mobile ? 'circuit-board__map--mobile' : 'circuit-board__map--desktop')}
      viewBox={mobile ? '8 0 315 ' + mobileHeight : '0 0 1080 331'} aria-hidden="true">
      {view.stages.map((stage, i) => {
        const first = nodes.find(n => n.stage === i);
        return (
          <g key={stage} transform={'translate(' + first.x + ' ' + (mobile ? first.y - 15 : 31) + ')'}
            className="circuit-board__stage">
            <text className="circuit-board__stage-label" x="0" y="0">{stage}</text>
            <path d={'M0 8H' + width} fill="none" />
          </g>
        );
      })}
      {view.links.map(({ from, to, out, input, label, kind }, i) => {
        const a = byId[from];
        const b = byId[to];
        const d = mobile ? mobileTrack(a, b, out, input, i) : desktopTrack(a, b, width, out, input, i);
        const delay = (a.stage * 1.3 + i % 3 * .20).toFixed(2) + 's';
        const endY = mobile ? b.y + 16 + input * .45 : b.y + H / 2 + input;
        const tone = kind === 'async' ? 'mint' : 'cyan';
        const arrow = 'M' + (b.x - 6) + ' ' + (endY - 3) + 'L' + (b.x - 1) + ' ' + endY + 'L' + (b.x - 6) + ' ' + (endY + 3);
        return (
          <g key={from + to} className={'circuit-board__link tone-' + tone}>
            <title>{a.title + ' to ' + b.title + ': ' + label}</title>
            <path d={d} className="circuit-board__trace" data-kind={kind} />
            <path d={arrow} className="circuit-board__arrow" />
            <path d={d} pathLength="100" className="circuit-board__pulse" style={{ '--phase': delay }} />
          </g>
        );
      })}
      {nodes.map(n => (
        <g key={n.id} className={'circuit-board__node tone-' + (n.id === 'edge' || n.id === 'queue' ? 'mint' : 'cyan')}
          transform={'translate(' + n.x + ' ' + n.y + ')'}>
          <ArchitectureNodeFrame width={width} />
          <rect className="circuit-board__glyph-frame" x="11" y="12" width="31" height="31" rx="8" />
          <path className="circuit-board__glyph" d={ICONS[n.glyph]} transform="translate(18.5 19.5) scale(.8)" />
          <text x="53" y="24" className="circuit-board__name">{n.title}</text>
          <text x="53" y="41" className="circuit-board__tech">{n.sub}</text>
        </g>
      ))}
    </svg>
  );
}

export default function ArchitectureFlow() {
  const board = useRef(null);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [viewIndex, setViewIndex] = useState(0);
  const view = ARCHITECTURE_VIEWS[viewIndex];

  useEffect(() => {
    const el = board.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="circuit-board glass" ref={board} data-powered={active && !paused}>
      <div className="circuit-board__head">
        <div className="circuit-board__identity">
          <svg className="circuit-board__activity" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h5l3-6 4 12 3-6h5" /></svg>
          <div><strong>Production architecture</strong><span>Reference designs for the platforms I build</span></div>
        </div>
        <button type="button" className="circuit-board__toggle" aria-pressed={paused} onClick={() => setPaused(v => !v)}>
          {paused ? 'Resume flow' : 'Pause flow'}
        </button>
      </div>
      <div className="circuit-board__views" role="group" aria-label="Architecture views">
        {ARCHITECTURE_VIEWS.map((item, index) => (
          <button key={item.id} type="button" className="circuit-board__view" aria-pressed={index === viewIndex}
            onClick={() => setViewIndex(index)}>{item.title}</button>
        ))}
      </div>
      <Board key={view.id + '-desktop'} view={view} />
      <Board key={view.id + '-mobile'} view={view} mobile />
      <div className="circuit-board__foot">
        <span className="circuit-board__legend">Direct request or write</span>
        <span className="circuit-board__legend circuit-board__legend--async">Queued work or event data</span>
      </div>
      <div className="circuit-board__notes">
        {view.notes.map(([title, note]) => (
          <div key={title}><strong>{title}</strong><p>{note}</p></div>
        ))}
      </div>
      <details className="circuit-board__connections">
        <summary>Connections and protocols</summary>
        <ul>
          {view.links.map(({ from, to, label }) => (
            <li key={from + to}>{view.nodes.find(n => n.id === from).title} &#8594; {view.nodes.find(n => n.id === to).title}: {label}</li>
          ))}
        </ul>
      </details>
    </figure>
  );
}
