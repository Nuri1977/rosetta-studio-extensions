'use strict';
// Recorded Nimble API for the tests, written by hand in the shape of the Nimble
// API documentation (nimble.com/developers/docs); NOT captured from a real
// account. Every name and number in it is made up.
//
// Token (Authorization: Bearer <token>) on https://api.nimble.com/api/v1.
// GET /contacts takes record_type, page and per_page and answers { meta: { page,
// pages, per_page, total }, resources: [...] }; each contact keeps its values in
// fields: { '<field name>': [{ value, modifier, field_id }] }. Errors are
// { message }; one 429.

const ORIGIN = 'https://api.nimble.com';
const KEY = 'recorded_nimble_key';

const createNimbleApi = () => {
  let calls = 0;
  const v = (value, modifier = '') => [{ value, modifier, field_id: 'f1' }];
  const contacts = [{ id: 'co5a1', record_type: 'company', object_type: 'contact', fields: { 'company name': v('Acme Ltd'), URL: v('acme.example.com', 'work'), phone: v('+44 20 7946 0000', 'work') }, created: '2025-12-01T10:00:00Z', updated: '2026-01-02T10:00:00Z', last_contacted: null, owner_id: 'u1', tags: [{ id: 't1', tag: 'partner' }] }];
  const add = (k) => contacts.push({ id: `pe${String(k).padStart(5, '0')}`, record_type: 'person', object_type: 'contact', fields: { 'first name': v(`Sam${k}`), 'last name': v('Park'), title: v('Buyer'), 'parent company': v('Acme Ltd'), email: v(`sam${k}@example.com`, 'work') }, created: '2026-01-03T10:00:00Z', updated: '2026-01-04T10:00:00Z', last_contacted: k % 2 ? '2026-01-05T10:00:00Z' : null, owner_id: 'u1', tags: [] });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid access token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path !== '/api/v1/contacts') return { status: 404, json: { message: 'Not found' } };
    const type = req.query.get('record_type') || 'all';
    const list = contacts.filter((c) => type === 'all' || c.record_type === type);
    const per = Number(req.query.get('per_page') || 30);
    const p = Number(req.query.get('page') || 1);
    return { json: { meta: { page: p, pages: Math.max(1, Math.ceil(list.length / per)), per_page: per, total: list.length }, resources: list.slice((p - 1) * per, p * per) } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createNimbleApi, ORIGIN };
