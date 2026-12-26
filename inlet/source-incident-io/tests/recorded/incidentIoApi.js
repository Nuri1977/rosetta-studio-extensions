'use strict';
// Recorded incident.io REST API for the tests, written by hand in the shape of
// incident.io's API reference (api-docs.incident.io); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer API key on https://api.incident.io. Incidents and users (v2) answer
// { <name>: [...], pagination_meta: { after, page_size } } and take page_size
// and after; follow-ups, severities and statuses answer one list. Errors are
// { type, status, errors: [{ message }] }; one 429.

const ORIGIN = 'https://api.incident.io';
const KEY = 'inc_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createIncidentIoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const incidents = [];
  const addIncident = (k) => incidents.push({ id: `01INC${String(k).padStart(4, '0')}`, reference: `INC-${k + 1}`, name: `Checkout slow ${k}`, summary: null, incident_status: { name: k % 3 ? 'Closed' : 'Investigating', category: k % 3 ? 'closed' : 'live' }, severity: { name: k % 2 ? 'Minor' : 'Major' }, incident_type: { name: 'Default' }, mode: 'standard', visibility: 'public', creator: { user: { email: 'oncall@acme.example' } }, permalink: `https://app.incident.io/acme/incidents/${k + 1}`, incident_role_assignments: [{ role: { name: 'Incident Lead' } }], custom_field_entries: [], created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + k * HOUR) });
  for (let k = 0; k < 260; k += 1) addIncident(k);
  const followUps = [{ id: 'fu1', incident_id: '01INC0000', title: 'Add a dashboard', description: null, status: 'outstanding', assignee: { email: 'dev@acme.example' }, priority: { name: 'High' }, completed_at: null, created_at: iso(T0), updated_at: iso(T0) }];
  const severities = [{ id: 'sev1', name: 'Major', description: 'Customers affected', rank: 2, created_at: iso(T0), updated_at: iso(T0) }, { id: 'sev2', name: 'Minor', description: 'Few affected', rank: 1, created_at: iso(T0), updated_at: iso(T0) }];
  const statuses = [{ id: 'st1', name: 'Investigating', description: '', category: 'live', rank: 1, created_at: iso(T0), updated_at: iso(T0) }];
  const users = [{ id: 'u1', name: 'Ola Oncall', email: 'oncall@acme.example', role: 'responder', slack_user_id: 'U1' }];
  const page = (name, rows, q) => {
    const size = Number(q.get('page_size') || 25);
    const a = q.get('after');
    const from = a ? rows.findIndex((r) => r.id === a) + 1 : 0;
    const list = rows.slice(from, from + size);
    const more = from + size < rows.length;
    return { json: { [name]: list, pagination_meta: { page_size: size, ...(more ? { after: list[list.length - 1].id } : {}) } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { type: 'authentication_error', status: 401, errors: [{ message: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'rate_limited', status: 429, errors: [{ message: 'Rate limited' }] } };
    if (req.path === '/v1/identity') return { json: { identity: { name: 'Warehouse key', roles: ['viewer'] } } };
    if (req.path === '/v2/incidents') return page('incidents', incidents, req.query);
    if (req.path === '/v2/users') return page('users', users, req.query);
    if (req.path === '/v2/follow_ups') return { json: { follow_ups: followUps } };
    if (req.path === '/v1/severities') return { json: { severities } };
    if (req.path === '/v1/incident_statuses') return { json: { incident_statuses: statuses } };
    return { status: 404, json: { type: 'not_found', status: 404, errors: [{ message: 'Not found' }] } };
  };
  return { key: KEY, handler, advance: () => addIncident(260) };
};

module.exports = { createIncidentIoApi, ORIGIN };
