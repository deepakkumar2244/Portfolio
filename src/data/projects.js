/**
 * Latest production work. Covers are real screenshots of the live sites
 * (public/projects/*.webp); icons are the published Play Store icons.
 */
export const PROJECTS = [
  {
    id: 'silkofheaven',
    name: 'Silk of Heaven',
    kind: 'Fashion / AI styling',
    category: 'commerce',
    summary: 'A fashion storefront for ready-made and made-to-order pieces, with an AI fitting room to preview looks before buying.',
    highlights: ['Clothing, shoes, bags and jewellery catalogue', 'AI fitting room for previewing outfits', 'Shop by style or build a look within a budget'],
    platforms: ['Website', 'AI fitting room'],
    stack: [],
    cover: '/projects/silkofheaven-catalogue.webp',
    icon: '/projects/icon-silkofheaven.svg',
    domain: 'silkofheaven.vercel.app',
    accent: '#9c6b81',
    links: [{ type: 'web', label: 'Website', href: 'https://silkofheaven.vercel.app/' }],
  },
  {
    id: 'experiencelife',
    name: 'Experience Life',
    kind: 'Furniture / Product catalogue',
    category: 'commerce',
    summary: 'A modern furniture site with an interactive room, a browsable catalogue and product enquiries for standard and custom orders.',
    highlights: ['Interactive 3D room and furniture collection', 'Product dimensions, materials and hardware details', 'Purchase enquiries and custom specifications'],
    platforms: ['Website', 'Product catalogue'],
    stack: [],
    cover: '/projects/experiencelife.webp',
    icon: '/projects/icon-experiencelife.svg',
    domain: 'experiencelife.vercel.app',
    accent: '#a27351',
    links: [{ type: 'web', label: 'Website', href: 'https://experiencelife.vercel.app/' }],
  },

  {
    id: 'horizoncapworld',
    name: 'HorizonCapWorld',
    kind: 'Blockchain · FinTech',
    category: 'blockchain',
    summary:
      'Blockchain-based crypto investment platform with custom investment plans, an investor portal, a marketing website and a full admin panel.',
    highlights: [
      'USDT (BEP-20) deposits on BNB Smart Chain',
      'Per-user deposit forwarder contracts and an on-chain payout pool',
      'Custom investment plans with multi-level referral commissions',
      'Admin control panel for plans, payouts and investors',
    ],
    platforms: ['Website', 'Investor Portal', 'Admin Panel'],
    stack: ['Solidity', 'Foundry', 'OpenZeppelin', 'Ethers.js', 'React', 'Node.js', 'MongoDB', 'Redis'],
    cover: '/projects/horizon.webp',
    icon: '/projects/icon-horizon.webp',
    domain: 'horizoncapworld.com',
    accent: '#d4a72c',
    links: [{ type: 'web', label: 'Website', href: 'https://horizoncapworld.com/' }],
  },
  {
    id: 'mirchiott',
    name: 'MirchiOTT',
    kind: 'OTT · Streaming',
    category: 'ott',
    summary:
      'Premium OTT streaming platform for movies, web series and live TV, delivered as an Android app, a website and an admin panel.',
    highlights: [
      'Movies, web series and live TV channels',
      'Subscription plans with secure payments',
      'Admin CMS with content, user and revenue analytics',
    ],
    metrics: [
      { label: 'Downloads', value: '1.7L+' },
      { label: 'Rating', value: '3.3★' },
    ],
    platforms: ['Android App', 'Website', 'Admin Panel'],
    stack: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Firebase', 'AWS S3', 'Nginx', 'PM2'],
    cover: '/projects/mirchi.webp',
    icon: '/projects/icon-mirchi.webp',
    domain: 'mirchiapp.in',
    accent: '#e11d2e',
    links: [
      { type: 'web', label: 'Website', href: 'https://mirchiapp.in/' },
      { type: 'app', label: 'Android App', href: 'https://play.google.com/store/apps/details?id=com.mirchi_ott.app' },
    ],
  },
  {
    id: 'samagran',
    name: 'Samagran',
    kind: 'Multi-vendor Commerce · Booking',
    category: 'commerce',
    summary:
      'Multi-vendor e-commerce and online Pandit booking platform, with separate customer and Pandit apps, a website and an admin panel.',
    highlights: [
      'Online and offline Puja booking with verified Pandits',
      'Multi-vendor Puja Samagri store with vendor onboarding',
      'Two Android apps: one for devotees, one for Pandits',
    ],
    platforms: ['Customer App', 'Pandit App', 'Website', 'Admin Panel'],
    stack: ['Node.js', 'Express', 'MongoDB', 'React', 'JWT', 'Payment Gateway'],
    cover: '/projects/samagran.webp',
    icon: '/projects/icon-samagran.webp',
    domain: 'samagran.com',
    accent: '#c0264d',
    links: [
      { type: 'web', label: 'Website', href: 'https://samagran.com/' },
      { type: 'app', label: 'E-commerce App', href: 'https://play.google.com/store/apps/details?id=com.samagran.app' },
      { type: 'app', label: 'Pandit App', href: 'https://play.google.com/store/apps/details?id=com.samagran_purohit.app' },
    ],
  },
  {
    id: 'gharmb',
    name: 'GharMB',
    kind: 'PropTech · Real Estate',
    category: 'realestate',
    summary:
      'Real estate platform for verified property listings, developers and agents, with property management tools, a website and an admin panel.',
    highlights: [
      'Verified listings, developer network and new projects',
      'Smart valuation and EMI tools',
      'Property management with an admin panel',
    ],
    platforms: ['Android App', 'Website', 'Admin Panel'],
    stack: ['Node.js', 'Express', 'MongoDB', 'React', 'Google Maps API'],
    cover: '/projects/gharmb.webp',
    icon: '/projects/icon-gharmb.webp',
    domain: 'gharmb.com',
    accent: '#ff5a3c',
    links: [
      { type: 'web', label: 'Website', href: 'https://gharmb.com/' },
      { type: 'app', label: 'Android App', href: 'https://play.google.com/store/apps/details?id=com.company.gharmb' },
    ],
  },
  {
    id: 'roccoplay',
    name: 'Roccoplay',
    kind: 'OTT · Streaming',
    category: 'ott',
    summary:
      'OTT streaming platform for movies, web series, dramas and short films, with an Android app, a website and an admin panel.',
    highlights: [
      'Movie, web series and short-film catalogue',
      'Subscriptions and gated playback',
      'Admin panel for content and subscribers',
    ],
    metrics: [{ label: 'Downloads', value: '10K+' }],
    platforms: ['Android App', 'Website', 'Admin Panel'],
    stack: ['Node.js', 'Express', 'MongoDB', 'JWT', 'AWS', 'Nginx'],
    cover: '/projects/roccoplay-preview.svg',
    icon: '/projects/icon-roccoplay.webp',
    domain: 'roccoplay.in',
    accent: '#ec4899',
    links: [
      { type: 'web', label: 'Website', href: 'https://roccoplay.in/' },
      { type: 'app', label: 'Android App', href: 'https://play.google.com/store/apps/details?id=com.roccoplay.app' },
    ],
  },
  {
    id: 'playonsports',
    name: 'PlayOn Sports',
    kind: 'Live TV · Sports Streaming',
    category: 'ott',
    summary:
      'Live TV and sports streaming platform for cricket, football and more, with an Android app, a website and an admin panel.',
    highlights: [
      'Live matches and TV channel streaming',
      'Real-time match updates managed from the admin panel',
      'Android app and web player',
    ],
    metrics: [{ label: 'Downloads', value: '1K+' }],
    platforms: ['Android App', 'Website', 'Admin Panel'],
    stack: ['Node.js', 'Express', 'MongoDB', 'Socket.IO', 'Nginx', 'PM2'],
    cover: '/projects/playon.webp',
    icon: '/projects/icon-playon.webp',
    domain: 'playonsports.online',
    accent: '#2563eb',
    links: [
      { type: 'web', label: 'Website', href: 'https://playonsports.online/' },
      { type: 'app', label: 'Android App', href: 'https://play.google.com/store/apps/details?id=com.cametech.playon' },
    ],
  },
  {
    id: 'catchandwatch',
    name: 'CatchAndWatch',
    kind: 'OTT · Social Media',
    category: 'ott',
    summary:
      'OTT and social media platform that combines video streaming, social networking and creator-focused features.',
    highlights: [
      'Movies, web series, short dramas and reels',
      'Real-time chat and notifications',
      'Creator content, subscriptions and monetization',
    ],
    platforms: ['Android App', 'Website', 'Admin Panel'],
    stack: ['React', 'Node.js', 'Express', 'Socket.IO', 'MongoDB', 'JWT'],
    cover: '/projects/catchandwatch-catalogue.webp',
    icon: '/projects/icon-catchandwatch.webp',
    domain: 'catchandwatch.com',
    accent: '#f97316',
    links: [
      { type: 'web', label: 'Website', href: 'https://www.catchandwatch.com/' },
      { type: 'app', label: 'Android App', href: 'https://play.google.com/store/apps/details?id=com.catchandwatch1.app' },
    ],
  },
];

export const PROJECT_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Blockchain', value: 'blockchain' },
  { label: 'OTT & Streaming', value: 'ott' },
  { label: 'Commerce', value: 'commerce' },
  { label: 'Real Estate', value: 'realestate' },
];

/** Older client work, shown as a compact list under the main grid. */
export const EARLIER_WORK = [
  { name: 'Nazar OTT', kind: 'VOD streaming platform', href: 'https://nazarott.com/' },
  { name: 'Nivesh', kind: 'FinTech web platform', href: 'https://nivesh.com/' },
  { name: 'MetroBrix', kind: 'Real estate portal', href: 'https://metrobrix.com' },
  { name: 'Tocken', kind: 'Real estate app + admin', href: 'https://admin-panel-realestate.vercel.app/admin' },
  { name: 'EcoSun Energy', kind: 'Solar services website', href: 'https://ecosunenergysolutions.in' },
  { name: 'RideWaves', kind: 'Travel & tours website', href: 'https://ridewaves.in' },
  { name: 'Dating App', kind: 'Real-time matching app', href: null },
];
