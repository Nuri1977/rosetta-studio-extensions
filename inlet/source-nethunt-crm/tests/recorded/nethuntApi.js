'use strict';
// Recorded NetHunt CRM API for the tests, written by hand in the shape of
// NetHunt's integration API documentation (nethunt.com/integration-api); NOT
// captured from a real account. Every name in it is made up.
//
// HTTP basic sign-in with the user's email and API key, under
// nethunt.com/api/v1/zapier. Every answer is a plain array.
// /triggers/new-record/<folder> takes since (created at or after it) and limit.

const ORIGIN = 'https://nethunt.com';
const EMAIL = 'ada@example.com';
const KEY = 'nethunt_recorded_key';
const AUTH = `Basic ${Buffer.from(`${EMAIL}:${KEY}`).toString('base64')}`;
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createNetHuntApi = () => {
  let calls = 0;
  const folders = [{ id: 'f1', name: 'Companies' }, { id: 'f2', name: 'Deals' }];
  const fields = { f1: ['Name', 'Website', 'Owner'], f2: ['Name', 'Amount', 'Stage', 'Company'] };
  const records = { f1: [], f2: [] };
  const add = (f, k, t) => records[f].push({ id: `${f}r${k}`, createdAt: iso(t ?? T0 + k * 60000), fields: f === 'f1' ? { Name: `Company ${k}`, Website: `c${k}.example.com`, Owner: [EMAIL] } : { Name: `Deal ${k}`, Amount: k * 100, Stage: k % 2 ? 'Won' : 'Open', Company: [`f1r${k}`] } });
  for (let k = 0; k < 140; k += 1) add('f1', k);
  for (let k = 0; k < 25; k += 1) add('f2', k);
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: 'Invalid credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/api/v1/zapier/triggers/readable-folder') return { json: folders };
    let m = req.path.match(/^\/api\/v1\/zapier\/triggers\/folder-field\/(\w+)$/);
    if (m && fields[m[1]]) return { json: fields[m[1]].map((name) => ({ name })) };
    m = req.path.match(/^\/api\/v1\/zapier\/triggers\/new-record\/(\w+)$/);
    if (!m || !records[m[1]]) return { status: 404, json: { error: 'Not found' } };
    const since = new Date(req.query.get('since') || 0).toISOString();
    const limit = Number(req.query.get('limit') || 10);
    return { json: records[m[1]].filter((r) => r.createdAt >= since).reverse().slice(0, limit) };
  };
  return { email: EMAIL, key: KEY, handler, advance: () => { add('f2', 25, T0 + 200 * 60000); } };
};

module.exports = { createNetHuntApi, ORIGIN };
