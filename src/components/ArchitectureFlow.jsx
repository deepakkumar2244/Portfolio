/**
 * Animated reference architecture: request packets travel from client apps
 * through the edge into services, data stores and the chain.
 */
const W = 172;
const H = 60;

const NODES = [
  // clients
  { id: 'web', x: 30, y: 70, title: 'Web App', sub: 'React · Next.js', tone: 'client' },
  { id: 'app', x: 30, y: 190, title: 'Android Apps', sub: 'Flutter clients', tone: 'client' },
  { id: 'admin', x: 30, y: 310, title: 'Admin Panel', sub: 'React · RBAC', tone: 'client' },
  // edge
  { id: 'edge', x: 290, y: 190, title: 'Edge / Gateway', sub: 'Cloudflare · Nginx', tone: 'edge' },
  // core
  { id: 'api', x: 545, y: 90, title: 'REST API', sub: 'Node.js · Express', tone: 'core' },
  { id: 'rt', x: 545, y: 190, title: 'Realtime', sub: 'Socket.IO', tone: 'core' },
  { id: 'jobs', x: 545, y: 290, title: 'Jobs & Webhooks', sub: 'Queues · Payments', tone: 'core' },
  // data / chain
  { id: 'mongo', x: 800, y: 30, title: 'MongoDB', sub: 'Primary data', tone: 'data' },
  { id: 'redis', x: 800, y: 125, title: 'Redis', sub: 'Cache · Sessions', tone: 'data' },
  { id: 's3', x: 800, y: 220, title: 'S3 + CDN', sub: 'Media · HLS', tone: 'data' },
  { id: 'chain', x: 800, y: 315, title: 'BNB Chain', sub: 'Solidity contracts', tone: 'chain' },
];

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

const EDGES = [
  ['web', 'edge'], ['app', 'edge'], ['admin', 'edge'],
  ['edge', 'api'], ['edge', 'rt'], ['edge', 'jobs'],
  ['api', 'mongo'], ['api', 'redis'], ['api', 's3'],
  ['rt', 'redis'], ['jobs', 'mongo'], ['jobs', 'chain'],
];

function curve(a, b) {
  const x1 = a.x + W;
  const y1 = a.y + H / 2;
  const x2 = b.x;
  const y2 = b.y + H / 2;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

const COLUMNS = [
  { x: 30, label: 'CLIENTS' },
  { x: 290, label: 'EDGE' },
  { x: 545, label: 'SERVICES' },
  { x: 800, label: 'DATA & CHAIN' },
];

export default function ArchitectureFlow() {
  return (
    <div className="arch glass">
      <div className="arch-scroll">
        <svg viewBox="0 0 1000 400" className="arch-svg" role="img" aria-label="Reference architecture: web, Android and admin clients connect through Cloudflare and Nginx to Node.js REST, realtime and job services, which use MongoDB, Redis, S3 with CDN, and BNB Chain smart contracts.">
          <defs>
            <linearGradient id="archStroke" x1="0" x2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--accent-2)" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          {COLUMNS.map((c) => (
            <text key={c.label} x={c.x} y={16} className="arch-col">{c.label}</text>
          ))}

          {EDGES.map(([from, to], i) => (
            <path key={`${from}-${to}`} id={`arch-e${i}`} d={curve(byId[from], byId[to])} className="arch-edge" />
          ))}

          {EDGES.map(([from, to], i) => (
            <circle key={`p-${from}-${to}`} r="3.2" className={`arch-packet arch-packet-${byId[to].tone}`}>
              <animateMotion dur={`${2.4 + (i % 4) * 0.35}s`} begin={`-${((i * 0.37) % 2.4).toFixed(2)}s`} repeatCount="indefinite">
                <mpath href={`#arch-e${i}`} />
              </animateMotion>
            </circle>
          ))}

          {NODES.map((n) => (
            <g key={n.id} className={`arch-node tone-${n.tone}`} transform={`translate(${n.x} ${n.y})`}>
              <rect width={W} height={H} rx="12" />
              <circle cx="18" cy={H / 2} r="4" className="arch-led" />
              <text x="32" y="26" className="arch-title">{n.title}</text>
              <text x="32" y="44" className="arch-sub">{n.sub}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
