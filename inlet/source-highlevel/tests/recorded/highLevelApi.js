'use strict';
// Recorded HighLevel (LeadConnector API v2) answers for the tests, written by
// hand in the shape of HighLevel's API documentation
// (highlevel.stoplight.io, marketplace.gohighlevel.com/docs); NOT captured
// from a real sub-account. Every name in it is made up.
//
// A private integration token as bearer, with a Version header. Contacts and
// opportunities answer { <entity>: [...], meta: { total, nextPageUrl,
// startAfterId, startAfter } } and page with startAfterId and startAfter
// through meta.nextPageUrl. Errors are { statusCode, message }; one 429.

const ORIGIN = 'https://services.leadconnectorhq.com';
const TOKEN = 'pit-recorded-token';
const LOC = 'loc123ABC';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createHighLevelApi = () => {
  let calls = 0;
  const contacts = [];
  for (let k = 1; k <= 230; k += 1) contacts.push({ id: `c${k}`, locationId: LOC, contactName: `ana diaz ${k}`, firstName: 'Ana', lastName: `Diaz ${k}`, companyName: null, email: `ana${k}@co.example`, phone: '+15550100', dnd: false, type: 'lead', source: 'form', assignedTo: 'u1', address1: null, city: 'Austin', state: 'TX', postalCode: '73301', country: 'US', timezone: 'America/Chicago', tags: ['webinar'], customFields: [{ id: 'cf1', value: 'gold' }], dateOfBirth: null, dateAdded: iso(T0 - (300 - k) * H), dateUpdated: iso(T0 - (300 - k) * H + 1000) });
  const opps = [];
  for (let k = 1; k <= 120; k += 1) opps.push({ id: `o${k}`, name: `Deal ${k}`, monetaryValue: 1000 + k, pipelineId: 'p1', pipelineStageId: `s${1 + (k % 3)}`, status: k % 4 ? 'open' : 'won', source: 'ads', assignedTo: 'u2', contact: { id: `c${k}`, name: 'Ana', email: `ana${k}@co.example` }, lastStatusChangeAt: iso(T0 - k * H), lastStageChangeAt: iso(T0 - k * H), createdAt: iso(T0 - 2 * k * H), updatedAt: iso(T0 - k * H) });
  const pipelines = [{ id: 'p1', name: 'Sales', showInFunnel: true, showInPieChart: true, stages: [{ id: 's1', name: 'New', position: 0 }, { id: 's2', name: 'Call', position: 1 }, { id: 's3', name: 'Won', position: 2 }] }, { id: 'p2', name: 'Renewals', showInFunnel: true, showInPieChart: false, stages: [{ id: 's9', name: 'Due', position: 0 }] }];
  const users = [1, 2, 3].map((k) => ({ id: `u${k}`, name: `User ${k}`, firstName: 'User', lastName: String(k), email: `user${k}@agency.example`, phone: null, roles: { type: 'account', role: k === 1 ? 'admin' : 'user', locationIds: [LOC] }, deleted: false }));
  const calendars = [1, 2].map((k) => ({ id: `cal${k}`, locationId: LOC, name: `Booking ${k}`, description: '', calendarType: 'round_robin', slug: `booking-${k}`, groupId: null, isActive: true, eventType: 'RoundRobin_OptimizeForAvailability', slotDuration: 30, teamMembers: [{ userId: 'u1' }] }));
  const after = (rows, q, path, key) => {
    const limit = Math.min(Number(q.get('limit') || 20), 100);
    const id = q.get('startAfterId');
    const from = id ? rows.findIndex((r) => r.id === id) + 1 : 0;
    const out = rows.slice(from, from + limit);
    const last = out[out.length - 1];
    const more = from + limit < rows.length;
    const next = new URLSearchParams(q);
    if (last) { next.set('startAfterId', last.id); next.set('startAfter', String(Date.parse(last.dateAdded || last.createdAt))); }
    return { json: { [key]: out, meta: { total: rows.length, currentPage: null, nextPage: null, prevPage: null, startAfterId: last ? last.id : null, startAfter: last ? Date.parse(last.dateAdded || last.createdAt) : null, nextPageUrl: more ? `${ORIGIN}${path}?${next}` : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { statusCode: 401, message: 'Invalid JWT' } };
    if (req.headers.version !== '2021-07-28') return { status: 400, json: { statusCode: 400, message: 'Version header missing' } };
    if ((req.query.get('locationId') || req.query.get('location_id')) !== LOC) return { status: 403, json: { statusCode: 403, message: 'The token does not have access to this location' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { statusCode: 429, message: 'Too many requests' } };
    if (req.path === '/contacts/') return after(contacts, req.query, req.path, 'contacts');
    if (req.path === '/opportunities/search') return after(opps, req.query, req.path, 'opportunities');
    if (req.path === '/opportunities/pipelines') return { json: { pipelines } };
    if (req.path === '/users/') return { json: { users } };
    if (req.path === '/calendars/') return { json: { calendars } };
    return { status: 404, json: { statusCode: 404, message: 'Cannot GET' } };
  };
  const advance = () => {
    contacts.push({ ...contacts[0], id: 'c999', email: 'new@co.example', dateAdded: iso(T0 + H), dateUpdated: iso(T0 + H) });
    opps[0].status = 'lost';
  };
  return { key: TOKEN, location: LOC, handler, advance };
};

module.exports = { createHighLevelApi, ORIGIN };
