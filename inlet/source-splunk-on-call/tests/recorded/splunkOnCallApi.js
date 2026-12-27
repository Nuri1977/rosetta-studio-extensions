'use strict';
// Recorded Splunk On-Call public and reporting APIs for the tests, written by
// hand in the shape of the API documentation (portal.victorops.com/public/api-docs.html);
// NOT captured from a real organization. Every name and ID in it is made up.
//
// X-VO-Api-Id and X-VO-Api-Key headers. Reporting incidents page with offset
// and limit; the other lists come whole. Errors are { error }.

const ORIGIN = 'https://api.victorops.com';
const ID = 'vo_id_recorded';
const KEY = 'vo_key_recorded';

const createSplunkOnCallApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const incident = (k) => ({ incidentNumber: String(k), startTime: t(1 + (k % 25)), currentPhase: k % 4 ? 'RESOLVED' : 'ACKED', entityState: 'CRITICAL', entityType: 'SERVICE', entityId: `disk-${k}`, entityDisplayName: `Disk full ${k}`, host: 'db-1', service: 'disk', routingKey: k % 2 ? 'database' : 'default', alertCount: 1 + (k % 3), lastAlertTime: t(1 + (k % 25)), lastAlertId: `a-${k}`, monitorName: 'Datadog', monitorType: 'API', incidentLink: `https://portal.victorops.com/ui/acme/incident/${k}`, pagedUsers: ['jdoe'], pagedTeams: ['team-db'], pagedPolicies: [{ policy: { name: 'DB', slug: 'pol-db' }, team: { name: 'Database', slug: 'team-db' } }], transitions: [{ name: 'ACKED', at: t(1 + (k % 25)), by: 'jdoe' }] });
  const incidents = Array.from({ length: 101 }, (_, k) => incident(k + 1));
  const users = [{ firstName: 'Jane', lastName: 'Doe', displayName: 'Jane Doe', username: 'jdoe', email: 'jane@example.com', createdAt: t(1), passwordLastUpdated: t(2), verified: true, _selfUrl: '/api-public/v1/user/jdoe' }];
  const handler = (req) => {
    if (req.headers['x-vo-api-id'] !== ID || req.headers['x-vo-api-key'] !== KEY) return { status: 403, json: { error: 'Invalid API credentials' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api-public/v2/user') return { json: { users, _selfUrl: '/api-public/v2/user' } };
    if (req.path === '/api-public/v1/team') return { json: [{ name: 'Database', slug: 'team-db', memberCount: 3, version: 2, isDefaultTeam: false, _selfUrl: '/api-public/v1/team/team-db', _membersUrl: '/api-public/v1/team/team-db/members' }] };
    if (req.path === '/api-public/v1/policies') return { json: { policies: [{ policy: { name: 'DB', slug: 'pol-db', _selfUrl: '/api-public/v1/policies/pol-db' }, team: { name: 'Database', slug: 'team-db' } }] } };
    if (req.path === '/api-public/v1/org/routing-keys') return { json: { routingKeys: [{ routingKey: 'database', targets: [{ policyName: 'DB', policySlug: 'pol-db', _teamUrl: '/api-public/v1/team/team-db' }], isDefault: false }, { routingKey: 'default', targets: [], isDefault: true }] } };
    if (req.path === '/api-reporting/v2/incidents') {
      const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 20);
      return { json: { offset: off, limit: lim, total: incidents.length, incidents: incidents.slice(off, off + lim) } };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => { incidents.push(incident(102)); users.push({ ...users[0], username: 'asmith', firstName: 'Al', displayName: 'Al Smith', email: 'al@example.com' }); };
  return { handler, id: ID, key: KEY, advance };
};

module.exports = { createSplunkOnCallApi, ORIGIN };
