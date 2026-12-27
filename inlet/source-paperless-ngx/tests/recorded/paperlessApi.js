'use strict';
// Recorded Paperless-ngx REST API for the tests, written by hand in the shape
// of the Paperless-ngx API documentation (docs.paperless-ngx.com/api); NOT
// captured from a real server. Every name and number in it is made up.
//
// "Authorization: Token <token>" on <server>/api. Lists take page and
// page_size and answer { count, next, previous, results }, next an absolute
// link. /documents/ takes ordering and modified__gte. Errors are { detail };
// one 429.

const ORIGIN = 'https://paperless.example.com';
const TOKEN = 'paperless_recorded_token';
const DAY = 24 * 3600000;

const createPaperlessApi = () => {
  let calls = 0;
  const docs = [];
  const base = Date.parse('2026-06-01T08:00:00Z');
  const addDoc = (k, t) => docs.push({ id: 100 + k, title: `Invoice ${k}`, content: 'Short text', correspondent: k % 2 ? 1 : null, document_type: 2, storage_path: null, tags: k % 3 ? [1] : [1, 2], created: '2026-05-01', created_date: '2026-05-01', modified: new Date(t).toISOString().replace('Z', '+00:00'), added: '2026-05-02T09:00:00.000000+02:00', deleted_at: null, archive_serial_number: k % 5 ? null : k, original_file_name: `scan-${k}.pdf`, archived_file_name: `invoice-${k}.pdf`, owner: 3, user_can_change: true, is_shared_by_requester: false, notes: [], custom_fields: k === 0 ? [{ field: 1, value: '42.50' }] : [], page_count: 2, mime_type: 'application/pdf' });
  for (let k = 0; k < 130; k += 1) addDoc(k, base + k * DAY);
  const named = (id, name, extra) => ({ id, slug: name.toLowerCase(), name, match: '', matching_algorithm: 6, is_insensitive: true, document_count: 10, owner: 3, user_can_change: true, ...extra });
  const lists = {
    tags: [named(1, 'Finance', { color: '#a6cee3', text_color: '#000000', is_inbox_tag: false }), named(2, 'Inbox', { color: '#ff0000', text_color: '#ffffff', is_inbox_tag: true })],
    correspondents: [named(1, 'Acme', { last_correspondence: '2026-05-01T00:00:00Z' })],
    document_types: [named(2, 'Invoice')],
    storage_paths: [named(4, 'Archive', { path: '{{ created_year }}/{{ title }}' })],
  };
  const page = (req, all) => {
    const size = Number(req.query.get('page_size') || 25);
    const n = Number(req.query.get('page') || 1);
    const results = all.slice((n - 1) * size, n * size);
    const next = n * size < all.length ? new URL(`${req.path}?${new URLSearchParams({ ...Object.fromEntries(req.query), page: String(n + 1) })}`, ORIGIN).href : null;
    return { json: { count: all.length, next, previous: null, all: all.map((r) => r.id), results } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/documents/') {
      const from = req.query.get('modified__gte');
      const rows = docs.filter((d) => !from || Date.parse(d.modified) >= Date.parse(from)).sort((a, b) => Date.parse(a.modified) - Date.parse(b.modified));
      return page(req, rows);
    }
    const m = req.path.match(/^\/api\/(\w+)\/$/);
    if (m && lists[m[1]]) return page(req, lists[m[1]]);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  // One document is edited, one new one is added.
  return { token: TOKEN, handler, advance: () => { docs[5].modified = '2026-12-20T10:00:00+00:00'; docs[5].title = 'Invoice 5 (paid)'; addDoc(130, Date.parse('2026-12-21T10:00:00Z')); } };
};

module.exports = { createPaperlessApi, ORIGIN };
