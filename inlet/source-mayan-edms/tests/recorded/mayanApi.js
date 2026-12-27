'use strict';
// Recorded Mayan EDMS REST API for the tests, written by hand in the shape of
// Mayan EDMS's API v4 (its /api/v4/swagger/ schema and documentation); NOT
// captured from a real server. Every document and user in it is made up.
//
// Authorization: Token … on /api/v4/…. Lists answer { count, next,
// previous, results }, paged with page and page_size.

const ORIGIN = 'https://docs.example.com';
const KEY = 'mayan_recorded_token';

const createMayanApi = () => {
  let calls = 0;
  const doc = (k) => ({ id: k, uuid: `5c1e0000-0000-4000-8000-${String(k).padStart(12, '0')}`, label: `invoice-${k}.pdf`, description: '', language: 'eng', document_type: { id: k % 2 ? 1 : 2, label: k % 2 ? 'Invoice' : 'Contract' }, file_latest: { id: 1000 + k, filename: `invoice-${k}.pdf`, mimetype: 'application/pdf', size: 20000 + k, timestamp: '2026-12-01T10:00:00.000000Z' }, datetime_created: '2026-11-15T09:30:00.123456Z' });
  const data = {
    documents: Array.from({ length: 215 }, (_, i) => doc(i + 1)),
    document_types: [{ id: 1, label: 'Invoice', filename_generator_backend: 'original', delete_time_period: 30, delete_time_unit: 'days', trash_time_period: null, trash_time_unit: null }, { id: 2, label: 'Contract', filename_generator_backend: 'uuid', delete_time_period: 30, delete_time_unit: 'days', trash_time_period: 365, trash_time_unit: 'days' }],
    cabinets: [{ id: 1, label: 'Finance', full_path: 'Finance', parent_id: null }, { id: 2, label: '2026', full_path: 'Finance / 2026', parent_id: 1 }],
    tags: [{ id: 1, label: 'paid', color: '#2e7d32' }, { id: 2, label: 'urgent', color: '#c62828' }, { id: 3, label: 'review', color: '#f9a825' }],
    metadata_types: [{ id: 1, name: 'invoice_number', label: 'Invoice number', default: '', lookup: '', validation: '', parser: '' }],
    users: [{ id: 1, username: 'admin', first_name: '', last_name: '', email: 'admin@example.com', is_active: true, is_superuser: true, date_joined: '2026-10-01T10:00:00Z', last_login: '2026-12-24T08:00:00Z' }, { id: 2, username: 'ana', first_name: 'Ana', last_name: 'Lee', email: 'ana@example.com', is_active: true, is_superuser: false, date_joined: '2026-10-02T10:00:00Z', last_login: null }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { detail: 'Service unavailable' } };
    if (req.path === '/api/v4/users/current/') return { json: data.users[0] };
    const m = req.path.match(/^\/api\/v4\/([a-z_]+)\/$/);
    const rows = m && data[m[1]];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const size = Number(req.query.get('page_size') || 40);
    const page = Number(req.query.get('page') || 1);
    const more = page * size < rows.length;
    return { json: { count: rows.length, next: more ? `${ORIGIN}${req.path}?page=${page + 1}&page_size=${size}` : null, previous: page > 1 ? `${ORIGIN}${req.path}?page=${page - 1}&page_size=${size}` : null, results: rows.slice((page - 1) * size, page * size) } };
  };
  const advance = () => { data.documents.push(doc(216)); data.documents[0].label = 'invoice-1-paid.pdf'; };
  return { handler, key: KEY, advance };
};

module.exports = { createMayanApi, ORIGIN };
