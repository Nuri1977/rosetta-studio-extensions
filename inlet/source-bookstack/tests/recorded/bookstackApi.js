'use strict';
// Recorded BookStack REST API for the tests, written by hand in the shape of
// BookStack's API documentation (<your BookStack>/api/docs); NOT captured from
// a real wiki. Every name and address in it is made up.
//
// Authorization: Token <id>:<secret>. Lists are { data, total } and take
// count, offset, sort and filter[field:op]. Errors are { error: { code, message } }.

const ORIGIN = 'https://wiki.example.com';
const ID = 'tok_id';
const SECRET = 'tok_secret';
const HOUR = 3600 * 1000;

const createBookstackApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('Z', '000Z');
  const base = (id, k) => ({ id, name: `Item ${id}`, slug: `item-${id}`, created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 1) * HOUR), created_by: 1, updated_by: 2, owned_by: 1 });
  const data = {
    shelves: [{ ...base(1, 1), description: 'Handbooks' }],
    books: Array.from({ length: 3 }, (_, k) => ({ ...base(k + 1, k + 2), description: `Book ${k + 1}` })),
    chapters: Array.from({ length: 4 }, (_, k) => ({ ...base(k + 1, k + 5), book_id: (k % 3) + 1, book_slug: `item-${(k % 3) + 1}`, description: '', priority: k })),
    pages: Array.from({ length: 620 }, (_, k) => ({ ...base(k + 1, 10 + k), book_id: (k % 3) + 1, chapter_id: k % 5 ? (k % 4) + 1 : 0, book_slug: 'item-1', priority: k, draft: k === 7, template: false, revision_count: 1 + (k % 3), editor: k % 2 ? 'markdown' : 'wysiwyg' })),
    attachments: [{ id: 1, name: 'Plan.pdf', extension: 'pdf', uploaded_to: 3, external: false, order: 1, created_at: iso(T0), updated_at: iso(T0 + HOUR), created_by: 1, updated_by: 1 }],
  };
  const dbTime = (s) => s.replace('T', ' ').slice(0, 19);
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${ID}:${SECRET}`) return { status: 401, json: { error: { code: 401, message: 'The provided token is not valid' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, message: 'Too Many Attempts.' } } };
    const m = req.path.match(/^\/api\/(\w+)$/);
    if (!m || !data[m[1]]) return { status: 404, json: { error: { code: 404, message: 'Not found' } } };
    let all = data[m[1]];
    const since = req.query.get('filter[updated_at:gte]');
    if (since) all = all.filter((r) => dbTime(r.updated_at) >= since);
    if (req.query.get('sort') !== '+id') all = [...all].reverse();
    const count = Math.min(Number(req.query.get('count') || 100), 500);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { data: all.slice(offset, offset + count), total: all.length } };
  };
  const advance = () => { data.pages[4] = { ...data.pages[4], name: 'Renamed', updated_at: iso(Date.now()) }; data.books.push({ ...base(4, 0), updated_at: iso(Date.now()), description: 'New' }); };
  return { handler, id: ID, secret: SECRET, advance };
};

module.exports = { createBookstackApi, ORIGIN };
