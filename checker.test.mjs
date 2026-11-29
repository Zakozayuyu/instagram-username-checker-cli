import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from './checker.mjs';

test('offline format preserves invalid rows and deduplicates handles', async () => {
  assert.deepEqual(await run(['format', ' @Mira.Studio ', 'mira.studio', 'bad name']), [
    { username: 'mira.studio', status: 'not_checked' },
    { username: 'bad name', status: 'invalid' },
  ]);
});

test('local errors stop before the network', async () => {
  let calls = 0;
  const options = { key: 'fixture', fetchApi() { calls++; } };
  await assert.rejects(run(['check', 'bad name'], options), /Invalid handle/);
  await assert.rejects(run(['check', ...Array(26).fill('x')], options), /1–25/);
  await assert.rejects(run(['status', 'wrong'], options), /UUID/);
  await assert.rejects(run(['check', 'mira']), /API_KEY/);
  assert.equal(calls, 0);
});

test('check submits once and status reads the original job', async () => {
  let id;
  const requests = [];
  const options = { key: 'fixture', report() {}, async fetchApi(url, init) {
    requests.push(init.method);
    assert.equal(init.headers.Authorization, 'Bearer fixture');
    if (init.method === 'POST') {
      const body = JSON.parse(init.body);
      assert.deepEqual(body.usernames, ['mira']);
      id = body.requestId;
    } else {
      assert.ok(url.endsWith('/' + id));
    }
    return Response.json({ code: 0, data: { requestId: id, state: 'unknown', rows: [{username:'mira',status:'unknown'}] } });
  }};
  await run(['check', '@Mira'], options);
  const job = await run(['status', id], options);
  assert.equal(job.rows[0].status, 'unknown');
  assert.deepEqual(requests, ['POST', 'GET']);
});

test('HTTP errors stay errors', async () => {
  await assert.rejects(run(['check', 'mira'], { key:'fixture', report() {}, fetchApi: () => new Response('', {status:429}) }), /HTTP 429/);
});
