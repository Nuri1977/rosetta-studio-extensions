'use strict';
// Recorded GitGuardian public API (v1) for the tests, written by hand in the
// shape of GitGuardian's API documentation (api.gitguardian.com docs); NOT
// captured from a real workspace. Every name in it is made up.
//
// "Authorization: Token <key>". Lists take per_page (at most 100) and cursor,
// answer a bare list, and put the next page in a Link header (rel="next"),
// which is left out on the last page. Errors are { detail }; one 429.

const ORIGIN = 'https://api.gitguardian.com';
const KEY = 'gg_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createGitguardianApi = () => {
  let calls = 0;
  const data = {
    '/v1/incidents/secrets': [],
    '/v1/sources': [1, 2, 3, 4].map((k) => ({ id: k, type: 'github', full_name: `acme/repo-${k}`, url: `https://github.com/acme/repo-${k}`, health: k === 4 ? 'at_risk' : 'safe', visibility: 'private', default_branch: 'main', monitored: k !== 3, external_id: `${1000 + k}`, open_incidents_count: k, closed_incidents_count: 2, last_scan: { date: iso(T0), status: 'finished' } })),
    '/v1/members': [1, 2].map((k) => ({ id: k, name: `Member ${k}`, email: `m${k}@acme.example`, role: k === 1 ? 'owner' : 'member', access_level: k === 1 ? 'owner' : 'member', active: true, created_at: iso(T0), last_login: iso(T0 + k * 1000) })),
  };
  const add = (k) => data['/v1/incidents/secrets'].push({ id: 500 + k, date: iso(T0 + k * 3600000), incident_name: `Secret ${k}`, detector: { name: k % 2 ? 'aws_iam' : 'slack_bot_token', display_name: k % 2 ? 'AWS Keys' : 'Slack Bot Token' }, secret_hash: `h${k}`, status: ['TRIGGERED', 'ASSIGNED', 'RESOLVED', 'IGNORED'][k % 4], severity: k % 3 ? 'high' : 'critical', validity: 'valid', regression: false, assignee_id: k % 4 === 1 ? 2 : null, assignee_email: k % 4 === 1 ? 'm2@acme.example' : null, occurrences_count: 1 + (k % 3), secret_presence: 'present', ignore_reason: k % 4 === 3 ? 'test_credential' : null, triggered_at: iso(T0 + k * 3600000), ignored_at: null, resolved_at: null, secret_revoked: false, risk_score: 40 + (k % 50), due_at: null, is_vaulted: false, public_exposure: 'none', tags: ['FROM_HISTORICAL_SCAN'], custom_tags: [], gitguardian_url: `https://dashboard.gitguardian.com/workspace/1/incidents/${500 + k}` });
  for (let k = 0; k < 230; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { detail: 'Invalid API key.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/v1/health') return { json: { detail: 'Valid API key.' } };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const per = Math.min(Number(req.query.get('per_page') || 20), 100);
    const from = Number(Buffer.from(req.query.get('cursor') || 'MA==', 'base64').toString());
    const headers = {};
    if (from + per < rows.length) headers.link = `<${ORIGIN}${req.path}?cursor=${Buffer.from(String(from + per)).toString('base64')}&per_page=${per}>; rel="next"`;
    return { headers, json: rows.slice(from, from + per) };
  };
  return { key: KEY, handler, advance: () => { add(230); data['/v1/incidents/secrets'][0].status = 'RESOLVED'; } };
};

module.exports = { createGitguardianApi, ORIGIN };
