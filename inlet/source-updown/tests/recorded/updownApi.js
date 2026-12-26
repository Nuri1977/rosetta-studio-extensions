'use strict';
// Recorded Updown.io API for the tests, written by hand in the shape of
// Updown.io's API documentation (updown.io/api); NOT captured from a real
// account. Every address in it is made up.
//
// X-API-KEY header. Lists are bare arrays; downtimes take page and answer
// 100 a page. Errors are { error }; one 429.

const ORIGIN = 'https://updown.io';
const KEY = 'ro-recorded-key';
const HOUR = 3600 * 1000;

const createUpdownApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const check = (k) => ({ token: `chk${k}`, url: `https://site${k}.example.com`, alias: `Site ${k}`, last_status: k === 2 ? 500 : 200, uptime: 99.9 - k, down: k === 2, down_since: k === 2 ? iso(T0 + 2 * HOUR) : null, error: k === 2 ? '500 Internal Server Error' : null, period: 60, apdex_t: 0.5, string_match: '', enabled: true, published: k === 0, disabled_locations: [], recipients: ['email:1'], last_check_at: iso(T0), next_check_at: iso(T0 + 60000), mute_until: null, favicon_url: null, custom_headers: {}, http_verb: 'GET/HEAD', http_body: null, ssl: { tested_at: iso(T0), expires_at: iso(T0 + 90 * 24 * HOUR), valid: true, error: null } });
  const checks = [0, 1, 2].map(check);
  const down = (k) => ({ id: `dt${k}`, error: k % 3 ? 'Timeout' : '502 Bad Gateway', started_at: iso(T0 + k * HOUR), ended_at: iso(T0 + k * HOUR + 120000), duration: 120, partial: k % 2 === 0 });
  const downtimes = { chk0: Array.from({ length: 150 }, (_, k) => down(k)), chk1: [], chk2: [down(500)] };
  const recipients = [{ id: 'email:1', type: 'email', name: 'ops@example.com', value: 'ops@example.com', selected: true }];
  const pages = [{ token: 'sp1', url: 'https://status.example.com', name: 'Status', description: '', visibility: 'public', access_key: null, checks: ['chk0', 'chk1'] }];
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/checks') return { json: checks };
    const m = req.path.match(/^\/api\/checks\/(\w+)\/downtimes$/);
    if (m) { const p = Number(req.query.get('page') || 1); return { json: (downtimes[m[1]] || []).slice((p - 1) * 100, p * 100) }; }
    if (req.path === '/api/recipients') return { json: recipients };
    if (req.path === '/api/status_pages') return { json: pages };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, key: KEY, advance: () => downtimes.chk1.unshift(down(900)) };
};

module.exports = { createUpdownApi, ORIGIN };
