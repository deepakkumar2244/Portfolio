import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createContactHandler } from './contact.js';

test('contact API checks origin and fields, limits submissions, and hides delivery failures', async (t) => {
  const accepted = [];
  const fake = createContactHandler({
    env: {},
    send: async (fields) => {
      if (fields.name === 'Fail') throw new Error('Private transport error');
      accepted.push(fields);
    },
  });
  const server = createServer(fake);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const data = { name: 'Test Person', email: 'visitor@example.test', service: 'Backend & APIs', message: 'A joint project' };
  const call = (body, other = {}) => fetch(origin + '/api/contact', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, ...other },
    body: JSON.stringify(body),
  });
  assert.equal((await fetch(origin + '/api/contact')).status, 405);
  assert.equal((await call(data, { Origin: 'https://other.example' })).status, 403);
  assert.equal((await call(data, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await call({ ...data, email: 'injected\n@example.test' })).status, 400);
  assert.equal((await call({ ...data, message: 'x'.repeat(22000) })).status, 413);
  assert.equal((await call({ ...data, website: 'bot' })).status, 200);
  assert.equal(accepted.length, 0);
  const fail = await call({ ...data, name: 'Fail' });
  assert.equal(fail.status, 503);
  assert(!JSON.stringify(await fail.json()).includes('Private transport error'));
  for (let n = 0; n < 3; n++) {
    const ok = await call(data);
    assert.equal(ok.status, 200);
    assert.deepEqual(await ok.json(), { ok: true });
  }
  assert.equal((await call(data)).status, 429);
  assert.equal(accepted.length, 3);
  assert.equal(accepted[0].email, 'visitor@example.test');
});
