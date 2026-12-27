'use strict';
// Recorded Papertrail API v1 for the tests, written by hand in the shape of
// Papertrail's API documentation (papertrail.com/help/http-api); NOT captured
// from a real account. Every name and address in it is made up.
//
// X-Papertrail-Token: <token>. Lists are plain arrays, not paged. Errors are
// { message }.

const ORIGIN = 'https://papertrailapp.com';
const TOKEN = 'pt_recorded';

const createPapertrailApi = () => {
  let calls = 0;
  const sys = (k) => ({ id: 3000 + k, name: `web-${k}`, hostname: `web-${k}`, ip_address: `198.51.100.${k}`, auto_delete: false, syslog: { hostname: 'logs1.papertrailapp.com', port: 12345 }, last_event_at: `2026-10-2${k % 10}T08:00:00-07:00`, _links: { self: { href: 'x' } } });
  const systems = [1, 2, 3, 4].map(sys);
  const arc = (d) => ({ start: `2026-10-${d}T00:00:00Z`, end: `2026-10-${d}T23:59:59Z`, start_formatted: `Oct ${d}`, filename: `2026-10-${d}.tsv.gz`, filesize: 1048576 * Number(d), _links: { download: { href: 'x' } } });
  const archives = [arc('20'), arc('21'), arc('22')];
  const handler = (req) => {
    if (req.headers['x-papertrail-token'] !== TOKEN) return { status: 401, json: { message: 'Authentication failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limited' } };
    if (req.path === '/api/v1/systems.json') return { json: systems };
    if (req.path === '/api/v1/groups.json') return { json: [{ id: 10, name: 'All Systems', system_wildcard: '*', systems: systems.map((s) => ({ id: s.id, name: s.name })) }, { id: 11, name: 'Web', system_wildcard: 'web-*', systems: [] }] };
    if (req.path === '/api/v1/searches.json') return { json: [{ id: 20, name: 'Errors', query: 'error OR fatal', group: { id: 10, name: 'All Systems' } }, { id: 21, name: '5xx', query: 'status=5', group: { id: 11, name: 'Web' } }, { id: 22, name: 'Deploys', query: 'program:deploy', group: { id: 10, name: 'All Systems' } }] };
    if (req.path === '/api/v1/destinations.json') return { json: [{ id: 30, filter: '', syslog: { hostname: 'logs1.papertrailapp.com', port: 12345, description: 'Default' } }] };
    if (req.path === '/api/v1/archives.json') return { json: archives };
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { systems.push(sys(5)); archives.push(arc('23')); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createPapertrailApi, ORIGIN };
