import nodemailer from 'nodemailer';

const inbox = 'kumar041232@gmail.com';
const emailPattern = /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/;
const maxBody = 20 * 1024;
const caps = { name: 100, email: 254, phone: 50, service: 100, budget: 100, message: 4000, website: 200 };
const windowMs = 15 * 60_000;

function sendResponse(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  if (Number(req.headers['content-length']) > maxBody) throw new RangeError();
  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > maxBody) throw new RangeError();
    return JSON.parse(raw);
  }
  const pieces = [];
  let bytes = 0;
  for await (const data of req.iterator({ destroyOnReturn: false })) {
    bytes += data.length;
    if (bytes > maxBody) throw new RangeError();
    pieces.push(data);
  }
  return JSON.parse(Buffer.concat(pieces).toString('utf8'));
}

function parseFields(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const fields = {};
  for (const [key, max] of Object.entries(caps)) {
    const value = payload[key] ?? '';
    if (typeof value !== 'string' || value.length > max || value.includes('\0')) return null;
    fields[key] = value.trim();
  }
  if (fields.website) return fields;
  if (!fields.name || !fields.service || !fields.message || !emailPattern.test(fields.email)) return null;
  return fields;
}

function createGmailSender(env) {
  let mailer;
  return async (fields) => {
    const user = env.EMAIL_USER?.trim();
    const pass = env.EMAIL_PASS?.replace(/\s+/g, '');
    if (!user || !emailPattern.test(user) || !pass ||
        (env.SMTP_HOST && env.SMTP_HOST !== 'smtp.gmail.com') ||
        (env.SMTP_PORT && Number(env.SMTP_PORT) !== 465)) {
      const err = new Error('Email is not configured.');
      err.code = 'CONTACT_NOT_CONFIGURED';
      throw err;
    }
    mailer ??= nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass },
      connectionTimeout: 7000, greetingTimeout: 7000, socketTimeout: 12000,
      tls: { minVersion: 'TLSv1.2' },
    });
    const sent = await mailer.sendMail({
      from: { name: 'Portfolio contact form', address: user },
      to: inbox,
      replyTo: fields.email,
      subject: 'New Project Inquiry - Portfolio',
      text: [
        'Name: ' + fields.name,
        'Email: ' + fields.email,
        'Phone: ' + (fields.phone || 'Not provided'),
        'Service: ' + fields.service,
        'Budget: ' + (fields.budget || 'Not provided'),
        '', 'Project details:', fields.message,
      ].join('\n'),
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    if (!sent.accepted?.length) throw new Error('No recipient accepted.');
  };
}

export function createContactHandler({ env = process.env, send = createGmailSender(env) } = {}) {
  const buckets = new Map();
  let globalBucket = { used: 0, reset: 0 };

  return async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return sendResponse(res, 405, { message: 'Use POST.' });
    }
    let validOrigin = false;
    try {
      const from = new URL(req.headers.origin);
      validOrigin = ['http:', 'https:'].includes(from.protocol) && from.host === req.headers.host;
    } catch { /* Not a same-origin browser request. */ }
    if (!validOrigin) return sendResponse(res, 403, { message: 'Invalid request origin.' });
    if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return sendResponse(res, 415, { message: 'Expected JSON.' });
    }

    let payload;
    try { payload = await readJson(req); } catch (err) {
      return sendResponse(res, err instanceof RangeError ? 413 : 400, { message: 'Form data is invalid or too large.' });
    }
    const fields = parseFields(payload);
    if (!fields) return sendResponse(res, 400, { message: 'Check your name, email, service and project details.' });
    if (fields.website) return sendResponse(res, 200, { ok: true });

    const now = Date.now();
    for (const [key, entry] of buckets) if (entry.reset <= now) buckets.delete(key);
    if (globalBucket.reset <= now) globalBucket = { used: 0, reset: now + windowMs };
    const forwarded = env.VERCEL === '1' && req.headers['x-vercel-forwarded-for'];
    const ip = (typeof forwarded === 'string' && forwarded.split(',')[0].trim()) || req.socket?.remoteAddress || 'unknown';
    const entry = buckets.get(ip) ?? { used: 0, reset: now + windowMs };
    const blockedUntil = globalBucket.used >= 24 ? globalBucket.reset : entry.used >= 4 ? entry.reset : 0;
    if (blockedUntil) {
      res.setHeader('Retry-After', String(Math.ceil((blockedUntil - now) / 1000)));
      return sendResponse(res, 429, { message: 'Too many messages. Please try again later.' });
    }
    entry.used++;
    globalBucket.used++;
    buckets.set(ip, entry);

    try {
      await send(fields);
      return sendResponse(res, 200, { ok: true });
    } catch (err) {
      // Never log submitted details or SMTP credentials.
      const message = err?.code === 'CONTACT_NOT_CONFIGURED'
        ? 'Email delivery is not configured. You can use the direct email link.'
        : 'Could not send your message. Please try again or use the direct email link.';
      return sendResponse(res, 503, { message });
    }
  };
}
