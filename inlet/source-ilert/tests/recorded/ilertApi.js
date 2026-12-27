'use strict';
// Recorded ilert REST API for the tests, written by hand in the shape of
// ilert's API documentation (api.ilert.com/api-docs); NOT captured from a real
// account. Every name and address in it is made up.
//
// Authorization: Bearer <API key>. Lists are plain arrays and take start-index
// and max-results (100 at most); alerts also take from. Errors are { message }.

const ORIGIN = 'https://api.ilert.com';
const KEY = 'il1api0000example';
const HOUR = 3600 * 1000;

const createIlertApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const data = {
    alerts: Array.from({ length: 230 }, (_, k) => ({ id: k + 1, summary: `Disk full on db-${k}`, details: 'Free space below 5%', status: k < 200 ? 'RESOLVED' : 'PENDING', priority: k % 4 ? 'LOW' : 'HIGH', alertKey: `disk-${k}`, alertSource: { id: 5, name: 'Prometheus' }, escalationPolicy: { id: 3 }, escalationRuleIndex: 0, assignedTo: k % 2 ? { id: 1, username: 'amelie' } : null, responders: [], links: [], reportTime: iso(T0 + k * HOUR), resolvedOn: k < 200 ? iso(T0 + k * HOUR + 600000) : null })),
    'alert-sources': [{ id: 5, name: 'Prometheus', integrationType: 'PROMETHEUS', status: 'ALL_ACCEPTED', active: true, alertCreation: 'ONE_ALERT_PER_EMAIL', alertPriorityRule: 'HIGH_DURING_SUPPORT_HOURS', escalationPolicy: { id: 3 }, autoResolutionTimeout: 'PT4H', teams: [{ id: 2, name: 'SRE' }] }],
    'escalation-policies': [{ id: 3, name: 'SRE default', repeating: true, frequency: 2, routingKey: 'sre', escalationRules: [{ escalationTimeout: 15, user: { id: 1 } }], teams: [{ id: 2 }] }],
    schedules: [{ id: 4, name: 'SRE weekly', timezone: 'Europe/Berlin', type: 'RECURRING', teams: [{ id: 2 }], currentShift: { user: { id: 1 }, start: iso(T0), end: iso(T0 + 168 * HOUR) }, nextShift: null }],
    users: [1, 2].map((id) => ({ id, firstName: `First${id}`, lastName: 'Example', email: `u${id}@example.com`, username: `user${id}`, timezone: 'Europe/Berlin', position: '', department: 'SRE', role: id === 1 ? 'ADMIN' : 'USER', language: 'en', region: 'DE' })),
    teams: [{ id: 2, name: 'SRE', visibility: 'PRIVATE', members: [{ user: { id: 1 }, role: 'ADMIN' }] }],
    services: [{ id: 8, name: 'API', status: 'OPERATIONAL', description: '', oneOpenIncidentOnly: false, showUptimeHistory: true, teams: [] }],
    incidents: [{ id: 9, summary: 'API slow', status: 'RESOLVED', message: 'Fixed', sendNotification: true, affectedServices: [{ impact: 'DEGRADED', service: { id: 8 } }], createdAt: iso(T0), updatedAt: iso(T0 + HOUR), resolvedOn: iso(T0 + HOUR) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { status: 401, message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/api/users/current') return { json: data.users[0] };
    const name = req.path.replace(/^\/api\//, '');
    if (!data[name]) return { status: 404, json: { message: 'Not found' } };
    let all = data[name];
    const from = req.query.get('from');
    if (name === 'alerts' && from) all = all.filter((a) => a.reportTime >= from);
    const max = Math.min(Number(req.query.get('max-results') || 20), 100);
    const start = Number(req.query.get('start-index') || 0);
    return { json: all.slice(start, start + max) };
  };
  const advance = () => {
    data.alerts[228] = { ...data.alerts[228], status: 'ACCEPTED' };
    data.alerts.push({ ...data.alerts[0], id: 231, status: 'PENDING', resolvedOn: null, reportTime: iso(Date.now()) });
    data.users[1] = { ...data.users[1], role: 'RESPONDER' };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createIlertApi, ORIGIN };
