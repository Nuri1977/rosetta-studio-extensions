'use strict';
// Recorded Huntress API for the tests, written by hand in the shape of
// Huntress's API documentation (api.huntress.io/docs); NOT captured from a
// real account. Every name, host and address in it is made up.
//
// HTTP Basic auth with the API key and secret. Lists are { <name>: [...],
// pagination: { limit, next_page_token, ... } } and take limit (500 at most)
// and page_token. Errors are { error }.

const ORIGIN = 'https://api.huntress.io';
const KEY = 'hk_0000example';
const SECRET = 'example-secret';
const HOUR = 3600 * 1000;

const createHuntressApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');
  const at = (k) => ({ created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 1) * HOUR) });
  const data = {
    organizations: [1, 2].map((id) => ({ id, account_id: 7, name: `Client ${id}`, key: `client-${id}`, notify_emails: ['soc@example.com'], microsoft_365_tenant_id: null, agents_count: 600, incident_reports_count: 3, logs_sources_count: 0, microsoft_365_users_count: 0, billable_identity_count: 0, sat_learner_count: 0, ...at(id) })),
    agents: Array.from({ length: 1210 }, (_, k) => ({ id: k + 1, account_id: 7, organization_id: (k % 2) + 1, hostname: `ws-${k}`, domain_name: 'corp.example', platform: k % 9 ? 'windows' : 'darwin', os: 'Windows 11 Pro', version: '0.13.90', arch: 'x86_64', win_build_number: 22631, serial_number: `SN${k}`, ipv4_address: '10.1.2.3', external_ip: '203.0.113.9', mac_addresses: ['00:11:22:33:44:55'], defender_status: 'Healthy', defender_substatus: 'Up to date', defender_policy_status: 'Compliant', firewall_status: 'Enabled', last_callback_at: iso(T0 + k * 60000), last_survey_at: iso(T0), ...at(k) })),
    incident_reports: Array.from({ length: 4 }, (_, k) => ({ id: 300 + k, account_id: 7, organization_id: 1, agent_id: k + 1, platform: 'windows', severity: k ? 'high' : 'critical', status: k === 3 ? 'closed' : 'sent', subject: `Footholds on ws-${k}`, summary: 'Persistent footholds found', body: '<p>Details</p>', indicator_types: ['footholds'], indicator_counts: { footholds: 2 }, remediations: [{ id: 1, type: 'manual', status: 'pending' }], sent_at: iso(T0 + k * HOUR), closed_at: k === 3 ? iso(T0 + 9 * HOUR) : null, status_updated_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 2) * HOUR) })),
    reports: [{ id: 50, organization_id: 1, type: 'monthly_summary', period: '2026-11', url: 'https://reports.example.com/50.pdf', ...at(1) }],
    billing_reports: [{ id: 60, plan: 'Managed EDR', quantity: 1210, amount: 120000, currency_type: 'usd', status: 'paid', receipt: 'https://billing.example.com/60', ...at(1) }],
  };
  const auth = `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { error: 'Invalid API credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/v1/account') return { json: { account: { id: 7, name: 'Example MSP', subdomain: 'examplemsp', status: 'enabled', ...at(0) } } };
    const name = req.path.replace(/^\/v1\//, '');
    if (!data[name]) return { status: 404, json: { error: 'Not Found' } };
    let all = data[name];
    const since = req.query.get('updated_at_min');
    if (since) all = all.filter((r) => r.updated_at >= since.replace(/\.\d+Z$/, 'Z'));
    const limit = Math.min(Number(req.query.get('limit') || 10), 500);
    const from = Number(req.query.get('page_token') || 0);
    const next = from + limit < all.length ? String(from + limit) : null;
    return { json: { [name]: all.slice(from, from + limit), pagination: { current_page_count: Math.min(limit, all.length - from), limit, total_count: all.length, next_page_token: next } } };
  };
  const advance = () => { data.agents[0] = { ...data.agents[0], hostname: 'renamed' }; data.incident_reports[1] = { ...data.incident_reports[1], status: 'closed', updated_at: iso(Date.now()) }; };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createHuntressApi, ORIGIN };
