'use strict';
// Recorded PocketBase Web API for the tests, written by hand in the shape of
// PocketBase's API documentation (pocketbase.io/docs/api-records); NOT
// captured from a real server. Every name in it is made up.
//
// Superuser token in the Authorization header. Lists take page and perPage
// and answer { page, perPage, totalItems, totalPages, items }. Errors are
// { status, message, data }; one 429.

const ORIGIN = 'https://pb.example.com';
const KEY = 'pb_recorded_superuser_token';

const createPocketbaseApi = () => {
  let calls = 0;
  const collections = [{ id: 'pbc_3142635823', name: '_superusers', type: 'auth', system: true, fields: [], created: '2026-01-01 10:00:00.000Z', updated: '2026-01-01 10:00:00.000Z' }, { id: 'pbc_1001', name: 'notes', type: 'base', system: false, fields: [{ name: 'title', type: 'text' }], created: '2026-01-02 10:00:00.000Z', updated: '2026-01-02 10:00:00.000Z' }, { id: 'pbc_1002', name: 'tags', type: 'base', system: false, fields: [{ name: 'label', type: 'text' }], created: '2026-01-02 10:00:00.000Z', updated: '2026-01-02 10:00:00.000Z' }];
  const records = { notes: [], tags: [{ id: 'tag000000000001', collectionId: 'pbc_1002', collectionName: 'tags', label: 'work', created: '2026-01-03 10:00:00.000Z', updated: '2026-01-03 10:00:00.000Z' }] };
  const addNote = (k) => records.notes.push({ id: `note${String(k).padStart(11, '0')}`, collectionId: 'pbc_1001', collectionName: 'notes', title: `Note ${k}`, done: k % 2 === 0, created: '2026-02-01 08:00:00.000Z', updated: '2026-02-02 08:00:00.000Z' });
  for (let k = 0; k < 430; k += 1) addNote(k);
  const list = (req, items) => {
    const per = Number(req.query.get('perPage') || 30);
    const page = Number(req.query.get('page') || 1);
    return { json: { page, perPage: per, totalItems: items.length, totalPages: Math.max(1, Math.ceil(items.length / per)), items: items.slice((page - 1) * per, page * per) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { status: 401, message: 'The request requires valid record authorization token.', data: {} } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too Many Requests.', data: {} } };
    if (req.path === '/api/collections') return list(req, collections);
    const m = req.path.match(/^\/api\/collections\/([a-z_]+)\/records$/);
    if (m && records[m[1]]) return list(req, records[m[1]]);
    return { status: 404, json: { status: 404, message: "The requested resource wasn't found.", data: {} } };
  };
  return { key: KEY, handler, advance: () => addNote(430) };
};

module.exports = { createPocketbaseApi, ORIGIN };
