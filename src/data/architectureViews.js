// Reference designs, not an inventory of any one production deployment.
const coreStages = ['Public clients', 'Public edge', 'Private app tier', 'Private data tier'];
const node = (id, stage, title, sub, glyph = id) => ({ id, stage, title, sub, glyph });
const link = (from, to, label, out = 0, input = 0, kind = 'sync') => ({ from, to, label, out, input, kind });

export const ARCHITECTURE_VIEWS = [
  {
    id: 'api', title: 'API & realtime', stages: coreStages,
    nodes: [
      node('web', 0, 'Web App', 'React · Next.js'), node('app', 0, 'Android Apps', 'Flutter'),
      node('admin', 0, 'Admin Panel', 'React'), node('edge', 1, 'Edge / Gateway', 'Cloudflare · Nginx'),
      node('api', 2, 'REST API', 'Node.js · Express'), node('rt', 2, 'Realtime', 'Socket.IO'),
      node('mongo', 3, 'MongoDB', 'Source of truth'), node('redis', 3, 'Redis', 'Cache · Pub/Sub'),
    ],
    links: [
      link('web', 'edge', 'HTTPS', 0, -12), link('app', 'edge', 'HTTPS'), link('admin', 'edge', 'HTTPS', 0, 12),
      link('edge', 'api', 'REST', -12), link('edge', 'rt', 'Socket.IO', 12),
      link('api', 'mongo', 'Read / write', -8), link('api', 'redis', 'Cache lookup', 8, -8),
      link('rt', 'redis', 'Pub/Sub', 0, 8, 'async'),
    ],
    notes: [
      ['Ingress', 'HTTPS reaches Cloudflare and Nginx. The edge applies rate limits and forwards API requests and Socket.IO connections.'],
      ['Access control', 'The API validates tokens and applies role-based access server-side. Admin permissions are not enforced by the UI alone.'],
      ['State & scaling', 'Stateless API instances can scale behind the gateway. MongoDB owns durable data; Redis is the shared cache and Socket.IO adapter.'],
    ],
  },
  {
    id: 'jobs', title: 'Payments & jobs',
    stages: ['External provider', 'Webhook ingress', 'Private queue', 'Private workers'],
    nodes: [
      node('provider', 0, 'Payment Provider', 'Razorpay example', 'edge'),
      node('receiver', 1, 'Webhook Handler', 'Signed payload', 'api'),
      node('queue', 2, 'Job Queue', 'Redis-backed', 'redis'),
      node('worker', 3, 'Payment Worker', 'Idempotent updates', 'jobs'),
      node('failed', 3, 'Failed Jobs', 'Manual review', 'jobs'),
    ],
    links: [
      link('provider', 'receiver', 'Signed POST'), link('receiver', 'queue', 'Enqueue', 0, 0, 'async'),
      link('queue', 'worker', 'Consume', -11, 0, 'async'), link('queue', 'failed', 'Retries exhausted', 11, 0, 'async'),
    ],
    notes: [
      ['Verify and acknowledge', 'Verify the signature over the raw request body. Return 2xx after the event has been accepted durably, not after processing finishes.'],
      ['Retry safely', 'The worker deduplicates by provider event ID and records the payment state in MongoDB. Retry transient failures with backoff.'],
      ['Handle failures', 'Keep exhausted jobs for review and alert on queue age or repeated errors. A customer-facing redirect is not proof of payment.'],
    ],
  },
  {
    id: 'media', title: 'Media streaming',
    stages: ['Playback clients', 'Control & delivery', 'Private origin'],
    nodes: [
      node('player', 0, 'Web / Android', 'HLS player', 'app'),
      node('playback', 1, 'Playback API', 'Entitlement check', 'api'),
      node('cdn', 1, 'Media CDN', 'HLS cache', 's3'),
      node('origin', 2, 'Amazon S3', 'Private media origin', 's3'),
    ],
    links: [
      link('player', 'playback', 'Playback grant', -11), link('player', 'cdn', 'HLS over HTTPS', 11),
      link('cdn', 'origin', 'Origin fetch'),
    ],
    notes: [
      ['Authorize playback', 'The API checks the entitlement and returns a time-limited playback grant for protected content.'],
      ['Deliver directly', 'The player pulls manifests and segments from the CDN over HTTPS. The API does not proxy video bytes.'],
      ['Protect the origin', 'Only the CDN can read the private S3 origin. Cache delivery assets and keep authorization separate from segment delivery.'],
    ],
  },
  {
    id: 'chain', title: 'On-chain deposits',
    stages: ['Public chain', 'Chain access', 'Private worker', 'Private data'],
    nodes: [
      node('chain', 0, 'BNB Smart Chain', 'BEP-20 · Solidity', 'chain'),
      node('rpc', 1, 'RPC Endpoint', 'Blocks · Event logs', 'edge'),
      node('indexer', 2, 'Deposit Indexer', 'Node.js · Ethers.js', 'jobs'),
      node('ledger', 3, 'Deposit Ledger', 'MongoDB · Dedupe', 'mongo'),
    ],
    links: [
      link('chain', 'rpc', 'Chain events', 0, 0, 'async'), link('rpc', 'indexer', 'Confirmed logs', 0, 0, 'async'),
      link('indexer', 'ledger', 'Upsert'),
    ],
    notes: [
      ['Read chain events', 'The worker polls logs via JSON-RPC and matches the expected network, token contract, and deposit address. Arrows show event data flow.'],
      ['Confirm before credit', 'Wait for the configured confirmation threshold and re-check block hashes to handle reorgs.'],
      ['Reconcile', 'Deduplicate by chain ID, transaction hash and log index. Persist the scan checkpoint so the worker can resume or replay a range.'],
    ],
  },
];
