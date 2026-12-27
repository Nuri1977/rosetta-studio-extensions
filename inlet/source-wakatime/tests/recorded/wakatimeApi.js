'use strict';
// Recorded WakaTime API v1 for the tests, written by hand in the shape of
// WakaTime's API documentation (wakatime.com/developers); NOT captured from a
// real account. Every name and ID in it is made up.
//
// Authorization: Basic with the base64 of the API key. Summaries come one per
// day from start to end (both included); projects page with page and give
// next_page; the other lists come whole.

const ORIGIN = 'https://wakatime.com';
const KEY = 'waka_recorded';

const createWakatimeApi = () => {
  let calls = 0;
  const project = (k) => ({ id: `p${k}`, name: `project-${k}`, color: null, badge: null, repository: k === 1 ? { provider: 'github', full_name: 'me/project-1' } : null, clients: [], has_public_url: false, url: `/projects/project-${k}`, urlencoded_name: `project-${k}`, first_heartbeat_at: '2026-01-01T10:00:00Z', last_heartbeat_at: '2026-12-20T10:00:00Z', created_at: '2026-01-01T10:00:00Z' });
  const projects = Array.from({ length: 101 }, (_, k) => project(k + 1));
  const goal = (k) => ({ id: `g${k}`, title: `Code ${k} hrs per day`, type: 'coding', delta: 'day', seconds: k * 3600, status: 'success', is_enabled: true, is_snoozed: false, snooze_until: null, is_inverse: false, ignore_days: ['saturday', 'sunday'], languages: [], projects: [], editors: [], categories: [], range_text: 'from Dec 1 until today', created_at: '2026-12-01T00:00:00Z', modified_at: null });
  const goals = [goal(1)];
  const machines = [{ id: 'm1', name: 'laptop', value: 'laptop', ip: '10.0.0.2', timezone: 'Europe/Skopje', last_seen_at: '2026-12-20T10:00:00Z', created_at: '2026-01-01T10:00:00Z' }];
  const day = (d) => ({ grand_total: { digital: '2:00', hours: 2, minutes: 0, text: '2 hrs', total_seconds: 7200.5 }, range: { date: d, start: `${d}T00:00:00Z`, end: `${d}T23:59:59Z`, text: d, timezone: 'UTC' }, projects: [{ name: 'project-1', total_seconds: 7200.5, percent: 100 }], languages: [{ name: 'SQL', total_seconds: 7200.5 }], editors: [{ name: 'VS Code' }], operating_systems: [{ name: 'Mac' }], categories: [{ name: 'Coding' }], machines: [{ name: 'laptop' }], dependencies: [] });
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(KEY).toString('base64')}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limited' } };
    if (req.path === '/api/v1/users/current') return { json: { data: { id: 'u1', username: 'coder', display_name: 'Coder', timezone: 'UTC' } } };
    if (req.path === '/api/v1/users/current/summaries') {
      const start = req.query.get('start'); const end = req.query.get('end');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start || '') || !/^\d{4}-\d{2}-\d{2}$/.test(end || '')) return { status: 400, json: { error: 'start and end are required' } };
      const data = [];
      for (let d = Date.parse(`${start}T00:00:00Z`); d <= Date.parse(`${end}T00:00:00Z`); d += 86400000) data.push(day(new Date(d).toISOString().slice(0, 10)));
      return { json: { data, start: `${start}T00:00:00Z`, end: `${end}T23:59:59Z`, cumulative_total: { seconds: data.length * 7200.5 } } };
    }
    if (req.path === '/api/v1/users/current/projects') {
      const p = Number(req.query.get('page') || 1); const pages = Math.ceil(projects.length / 100);
      return { json: { data: projects.slice((p - 1) * 100, p * 100), total: projects.length, total_pages: pages, page: p, prev_page: p > 1 ? p - 1 : null, next_page: p < pages ? p + 1 : null } };
    }
    if (req.path === '/api/v1/users/current/goals') return { json: { data: goals, total: goals.length, total_pages: 1 } };
    if (req.path === '/api/v1/users/current/machine_names') return { json: { data: machines, total: machines.length, total_pages: 1 } };
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => { projects.push(project(102)); goals.push(goal(2)); };
  return { handler, key: KEY, advance };
};

module.exports = { createWakatimeApi, ORIGIN };
