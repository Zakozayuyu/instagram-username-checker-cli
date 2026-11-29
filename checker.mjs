import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const endpoint = 'https://igusernamechecker.com/api/v1/check';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const usage = 'Usage: node checker.mjs format HANDLE... | check HANDLE... | status REQUEST_ID';

export function review(values) {
  if (!values.length || values.length > 25) throw new Error('Supply 1–25 handles.');
  const names = [...new Set(values.map(value => value.trim().replace(/^@/, '').toLowerCase()))];
  return names.map(username => ({
    username,
    status: /^[a-z0-9._]{1,30}$/.test(username) ? 'not_checked' : 'invalid',
  }));
}

export async function run(args, { key, fetchApi = fetch, report = console.error } = {}) {
  const [command, ...values] = args;
  if (command === 'format') return review(values);
  if (!['check', 'status'].includes(command)) throw new Error(usage);
  if (!key?.trim()) throw new Error('Set IG_USERNAME_API_KEY to your Username Check API key.');

  let url = endpoint;
  let body;
  let requestId;
  if (command === 'check') {
    const rows = review(values);
    if (rows.some(row => row.status === 'invalid')) {
      throw new Error('Invalid handle in list. Run format to identify it before starting a paid check.');
    }
    requestId = randomUUID();
    report('Request ID: ' + requestId + '\nTo recover this job, run: node checker.mjs status ' + requestId);
    body = JSON.stringify({ requestId, usernames: rows.map(row => row.username) });
  } else {
    if (values.length !== 1 || !uuid.test(values[0])) throw new Error('Supply the original UUID v4 request ID.');
    requestId = values[0];
    url += '/' + requestId;
  }

  const response = await fetchApi(url, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + key.trim(), ...(body && { 'Content-Type': 'application/json' }) },
    body, redirect: 'error', signal: AbortSignal.timeout(30000),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.code !== 0) {
    throw new Error('Username Check API HTTP ' + response.status + ' — ' + (payload?.message || 'unrecognized response'));
  }
  if (payload.data?.requestId !== requestId || !Array.isArray(payload.data.rows)) {
    throw new Error('Unexpected job response. Use status with the original request ID.');
  }
  return payload.data;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args[0] === '--help' || args[0] === '-h') {
    console.log(usage);
  } else {
    try {
      const result = await run(args, { key: process.env.IG_USERNAME_API_KEY });
      console.log(JSON.stringify(result, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
