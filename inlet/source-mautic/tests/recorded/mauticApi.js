'use strict';
// Recorded Mautic REST API for the tests, written by hand in the shape of
// Mautic's API reference (developer.mautic.org); NOT captured from a real
// instance. Every name in it is made up.
//
// Basic sign-in on <instance>/api. Lists answer { total, <name>: { "<id>":
// {...} } } (an empty list when there are none) and take start, limit,
// orderBy and orderByDir. Errors are { errors: [{ code, message }] }; one 429.

const ORIGIN = 'https://mautic.example.com';
const USER = 'api-reader';
const PASS = 'recorded-password';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');

const createMauticApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 5, 1);
  const contacts = [];
  const addContact = (k) => contacts.push({ id: k + 1, isPublished: true, dateAdded: iso(T0 + k * HOUR), dateModified: k % 2 ? iso(T0 + k * HOUR) : null, dateIdentified: iso(T0 + k * HOUR), lastActive: null, points: k % 10, stage: k % 3 ? null : { id: 1, name: 'Lead' }, owner: k % 3 ? null : { id: 2, firstName: 'Sam' }, tags: k % 4 ? [] : [{ id: 1, tag: 'webinar' }], fields: { all: { id: k + 1, email: `person${k}@example.com`, firstname: `First${k}`, lastname: 'Doe', company: 'Acme', country: 'North Macedonia' } } });
  for (let k = 0; k < 230; k += 1) addContact(k);
  const segments = [{ id: 1, name: 'Newsletter', alias: 'newsletter', description: null, isPublished: true, isGlobal: true, filters: [{ field: 'country', operator: '=' }], dateAdded: iso(T0), dateModified: null }];
  const campaigns = [];
  const emails = [{ id: 4, name: 'Welcome', subject: 'Welcome aboard', emailType: 'template', isPublished: true, sentCount: 120, readCount: 80, publishUp: null, dateAdded: iso(T0), dateModified: iso(T0) }];
  const page = (name, rows, q) => {
    const start = Number(q.get('start') || 0);
    const limit = Number(q.get('limit') || 30);
    const list = rows.slice(start, start + limit);
    return { json: { total: String(rows.length), [name]: list.length ? Object.fromEntries(list.map((r) => [String(r.id), r])) : [] } };
  };
  const auth = `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { errors: [{ code: 401, message: 'API authorization denied.', type: 'access_denied' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: 429, message: 'Too many requests' }] } };
    if (req.path === '/api/users/self') return { json: { id: 3, username: USER, email: 'api@example.com' } };
    if (req.path === '/api/contacts') return page('contacts', contacts, req.query);
    if (req.path === '/api/segments') return page('lists', segments, req.query);
    if (req.path === '/api/campaigns') return page('campaigns', campaigns, req.query);
    if (req.path === '/api/emails') return page('emails', emails, req.query);
    return { status: 404, json: { errors: [{ code: 404, message: 'Requested URL not found' }] } };
  };
  return { user: USER, pass: PASS, handler, advance: () => addContact(230) };
};

module.exports = { createMauticApi, ORIGIN };
