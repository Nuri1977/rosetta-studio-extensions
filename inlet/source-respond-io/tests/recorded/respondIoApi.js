'use strict';
// Recorded respond.io answers for the tests, written by hand in the shape of
// respond.io's Developer API v2 documentation (developers.respond.io); NOT
// captured from a real workspace. Every name in it is made up.
//
// Bearer token. Lists are { items, pagination: { next, previous } } where
// next is an address with cursorId; contacts are listed by POST
// /contact/list with a search and filter body. Errors are { code, message };
// one 429 on the way.

const ORIGIN = 'https://api.respond.io';
const TOKEN = 'respond-recorded-token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createRespondIoApi = () => {
  let calls = 0;
  const contacts = [];
  for (let k = 1; k <= 410; k += 1) contacts.push({ id: 5000 + k, firstName: `Sam ${k}`, lastName: null, phone: `+6011${String(1000000 + k)}`, email: k % 3 ? `sam${k}@mail.example` : null, language: 'en', profilePic: null, countryCode: 'MY', status: k % 5 ? 'open' : 'closed', assignee: k % 2 ? { id: 11, firstName: 'Ana', lastName: 'Lee', email: 'ana@team.example' } : null, created_at: Math.floor((T0 - k * H) / 1000), lifecycle: k % 4 ? 'Lead' : 'Customer', tags: ['vip'].slice(0, k % 2), custom_fields: [{ name: 'Plan', value: 'Pro' }] });
  const users = [11, 12, 13].map((id, i) => ({ id, firstName: ['Ana', 'Ben', 'Cy'][i], lastName: 'Lee', email: `${['ana', 'ben', 'cy'][i]}@team.example`, role: i ? 'agent' : 'owner', team: i === 2 ? null : { id: 1, name: 'Support' }, restrictions: [] }));
  const channels = [{ id: 1, name: 'WhatsApp main', source: 'whatsapp_cloud', created_at: Math.floor((T0 - 900 * H) / 1000) }, { id: 2, name: 'Site chat', source: 'website_chat', created_at: Math.floor((T0 - 800 * H) / 1000) }];
  const fields = [{ id: 1, name: 'Plan', slug: 'plan', description: null, dataType: 'list', allowedValues: ['Free', 'Pro'] }, { id: 2, name: 'Birthday', slug: 'birthday', description: 'Day of birth', dataType: 'date', allowedValues: null }];
  const list = (rows, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 100);
    const cursor = req.query.get('cursorId');
    const at = cursor ? rows.findIndex((r) => String(r.id) === cursor) + 1 : 0;
    const items = rows.slice(at, at + limit);
    return { json: { items, pagination: { next: at + limit < rows.length ? `${ORIGIN}${req.path}?limit=${limit}&cursorId=${items[items.length - 1].id}` : null, previous: null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { code: 401, message: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 429, message: 'Too many requests' } };
    if (req.path === '/v2/contact/list') {
      if (req.method !== 'POST' || !req.body || !req.body.filter) return { status: 400, json: { code: 400, message: 'filter is required' } };
      return list(contacts, req);
    }
    if (req.path === '/v2/space/user') return list(users, req);
    if (req.path === '/v2/space/channel') return list(channels, req);
    if (req.path === '/v2/space/custom_field') return list(fields, req);
    return { status: 404, json: { code: 404, message: 'Not found' } };
  };
  const advance = () => {
    contacts.push({ ...contacts[0], id: 9999, firstName: 'New', created_at: Math.floor((T0 + H) / 1000) });
    contacts[1].lifecycle = 'Customer';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createRespondIoApi, ORIGIN };
