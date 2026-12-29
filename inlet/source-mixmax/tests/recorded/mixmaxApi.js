'use strict';
// Recorded Mixmax REST API (v1) for the tests, written by hand in the shape of
// Mixmax's API reference (developer.mixmax.com); NOT captured from a real
// account. Every name in it is made up.
//
// X-API-Token header on api.mixmax.com/v1. Lists take limit and next and
// answer { results, next, hasNext, previous, hasPrevious }. Sequences carry
// ISO times; templates and unsubscribes carry milliseconds. Errors are
// { message }; one 429 on the way.

const ORIGIN = 'https://api.mixmax.com';
const KEY = 'mixmax_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const oid = (p, k) => `${p}${String(k).padStart(23, '0')}`;

const createMixmaxApi = () => {
  let calls = 0;
  const data = { sequences: [], snippets: [], unsubscribes: [] };
  for (let k = 0; k < 130; k += 1) data.sequences.push({ _id: oid('a', k), userId: oid('u', 1), name: `Sequence ${k}`, createdAt: iso(T0 + k * 60000), stages: [oid('s', k)], variables: ['first name'], cc: [], bcc: k === 1 ? [{ email: 'crm@example.com' }] : [], sendStagesAsReplies: true, linkTrackingEnabled: true, fileTrackingEnabled: false, notificationsEnabled: true, timezone: 'Europe/Skopje' });
  for (let k = 0; k < 12; k += 1) data.snippets.push({ _id: oid('b', k), userId: oid('u', 1), createdAt: T0 + k * 60000, savedAt: T0 + k * 120000, name: `Template ${k}`, title: 'Quick question, {{first name}}', source: '<p>Hi {{first name}},</p>', shared: k % 2 ? { teams: ['t1'] } : {}, isInline: k > 9 });
  const addUnsub = (k) => data.unsubscribes.push({ _id: oid('c', k), createdAt: T0 + k * 1000, email: `gone${k}@example.com`, name: null, orgId: 'org1', userId: oid('u', 1), ...(k % 3 ? {} : { sequenceId: oid('a', 1) }) });
  for (let k = 0; k < 340; k += 1) addUnsub(k);
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 50), 300);
    const off = q.get('next') ? Number(Buffer.from(q.get('next'), 'base64').toString()) : 0;
    const hasNext = off + limit < rows.length;
    return { json: { results: rows.slice(off, off + limit), next: hasNext ? Buffer.from(String(off + limit)).toString('base64') : null, hasNext, previous: null, hasPrevious: off > 0 } };
  };
  const handler = (req) => {
    if (req.headers['x-api-token'] !== KEY) return { status: 401, json: { message: 'Invalid API token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    if (req.path === '/v1/users/me') return { json: { _id: oid('u', 1), email: 'ana@acme.example', name: 'Ana' } };
    if (req.path === '/v1/sequences') return page(data.sequences, req.query);
    if (req.path === '/v1/snippets') return page(data.snippets, req.query);
    if (req.path === '/v1/unsubscribes') return page(data.unsubscribes, req.query);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addUnsub(340); data.sequences[2].name = 'Sequence 2, renamed'; } };
};

module.exports = { createMixmaxApi, ORIGIN };
