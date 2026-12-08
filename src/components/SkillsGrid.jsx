import Icon from './Icon';

const SKILLS = [
  {
    icon: 'server',
    title: 'Backend & APIs',
    desc: 'Service design, auth, payments, real-time events and data modelling for apps with lakhs of users.',
    tools: ['Node.js', 'Express', 'REST', 'Socket.IO', 'JWT / RBAC', 'Redis'],
  },
  {
    icon: 'hexagon',
    title: 'Blockchain & Smart Contracts',
    desc: 'EVM contracts for deposits, payouts and referrals, plus the off-chain indexing and admin tooling around them.',
    tools: ['Solidity', 'Foundry', 'OpenZeppelin', 'Ethers.js', 'BNB Chain'],
  },
  {
    icon: 'layout',
    title: 'Frontend & Admin Panels',
    desc: 'Fast, accessible web apps and data-heavy admin dashboards that operations teams use every day.',
    tools: ['React', 'Next.js', 'TypeScript', 'Tailwind', 'Vite'],
  },
  {
    icon: 'database',
    title: 'Data & Storage',
    desc: 'Schema design, indexing and caching for catalogues, transactions and media at scale.',
    tools: ['MongoDB', 'MySQL', 'Redis', 'Firebase', 'AWS S3'],
  },
  {
    icon: 'cloud',
    title: 'Cloud & DevOps',
    desc: 'Containerised deployments, CI/CD, reverse proxies, SSL, CDN and the monitoring to keep it all running.',
    tools: ['AWS', 'Docker', 'Nginx', 'PM2', 'GitHub Actions', 'Cloudflare'],
  },
  {
    icon: 'link',
    title: 'Integrations',
    desc: 'Payment gateways, OTP, push notifications, maps and messaging, wired in with retries and webhooks.',
    tools: ['Razorpay', 'FCM', 'WhatsApp API', 'Google Maps', 'SMS OTP'],
  },
];

export default function SkillsGrid() {
  return (
    <div className="skills-grid" data-stagger>
      {SKILLS.map((s) => (
        <div className="skill-card glass spot" key={s.title}>
          <span className="skill-icon"><Icon name={s.icon} size={20} /></span>
          <h3>{s.title}</h3>
          <p>{s.desc}</p>
          <div className="chip-row">
            {s.tools.map((t) => <span className="chip" key={t}>{t}</span>)}
          </div>
        </div>
      ))}
    </div>
  );
}
