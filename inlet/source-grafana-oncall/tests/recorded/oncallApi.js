'use strict';
// Recorded Grafana OnCall answers for the tests, written by hand in the shape
// of the OnCall HTTP API documentation (grafana.com/docs/oncall/latest/oncall-api-reference);
// NOT captured from a real stack. Every name in it is made up.
//
// The API token goes in the Authorization header as is, on
// <api address>/api/v1/<list>/. Lists answer
// { count, next, previous, results, page_size, current_page_number, total_pages },
// 50 a page, next being a whole link. Errors are { detail }; one 429 on the way.

const ORIGIN = 'https://oncall-prod-eu-west-0.grafana.net';
const BASE = '/oncall/api/v1';
const TOKEN = 'oncall_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '.000000Z');

const createOnCallApi = () => {
  let calls = 0;
  const group = (k) => ({ id: `IAG${k}`, integration_id: 'CFRPV98RPR1U8', team_id: 'TE5EF3RQHJQPI', route_id: 'RIYGUJXCPFHXY', title: `CPU high on host-${k}`, state: k % 3 ? 'resolved' : 'new', alerts_count: 1 + (k % 4), created_at: iso(T0 + k * H), acknowledged_at: k % 3 ? iso(T0 + k * H + 60000) : null, acknowledged_by: k % 3 ? 'U4DNY931HHJS5' : null, resolved_at: k % 3 ? iso(T0 + k * H + 600000) : null, resolved_by: k % 3 ? 'U4DNY931HHJS5' : null, silenced_at: null, labels: [{ key: { id: 'l1', name: 'env' }, value: { id: 'v1', name: 'prod' } }], permalinks: { web: `https://acme.grafana.net/a/grafana-oncall-app/alert-groups/IAG${k}` } });
  const groups = [];
  for (let k = 1; k <= 120; k += 1) groups.push(group(k));
  const lists = {
    alert_groups: () => groups,
    integrations: () => [{ id: 'CFRPV98RPR1U8', name: 'Grafana Alerting', team_id: 'TE5EF3RQHJQPI', type: 'grafana_alerting', link: 'https://oncall.example/integrations/v1/grafana_alerting/abc/', maintenance_mode: null, default_route: { id: 'RIYGUJXCPFHXY', escalation_chain_id: 'F5JU6KJET33FE' } }],
    escalation_chains: () => [{ id: 'F5JU6KJET33FE', name: 'Default', team_id: 'TE5EF3RQHJQPI' }],
    schedules: () => [{ id: 'SBM7DV7BKFUYU', name: 'Primary', team_id: 'TE5EF3RQHJQPI', type: 'web', time_zone: 'Europe/Berlin', on_call_now: ['U4DNY931HHJS5'], shifts: ['OH3V5FYQEYJ6M'], ical_url_primary: null }],
    users: () => [1, 2, 3].map((k) => ({ id: k === 1 ? 'U4DNY931HHJS5' : `U${k}`, email: `ops${k}@co.example`, username: `ops${k}`, name: `Ops ${k}`, role: k === 1 ? 'admin' : 'user', timezone: 'Europe/Berlin', teams: ['TE5EF3RQHJQPI'], is_phone_number_verified: k === 1 })),
    teams: () => [{ id: 'TE5EF3RQHJQPI', name: 'SRE', email: 'sre@co.example', grafana_id: 4 }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== TOKEN) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const m = req.path.match(/^\/oncall\/api\/v1\/(\w+)\/$/);
    const l = m && lists[m[1]];
    if (!l) return { status: 404, json: { detail: 'Not found.' } };
    const rows = l();
    const page = Number(req.query.get('page') || 1);
    const total = Math.max(1, Math.ceil(rows.length / 50));
    const link = (p) => (p >= 1 && p <= total ? `${ORIGIN}${BASE}/${m[1]}/?page=${p}` : null);
    return { json: { count: rows.length, next: link(page + 1), previous: link(page - 1), results: rows.slice((page - 1) * 50, page * 50), page_size: 50, current_page_number: page, total_pages: total } };
  };
  const advance = () => {
    groups.unshift(group(121));
    groups[3].state = 'resolved';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createOnCallApi, ORIGIN };
