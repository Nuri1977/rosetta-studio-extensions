'use strict';
// Recorded Sesame HR answers for the tests, written by hand in the shape of
// Sesame's public API documentation (apidocs.sesametime.com); NOT captured
// from a real company. Every name in it is made up.
//
// Bearer token on api-<region>.sesametime.com. Lists answer
// { data, meta: { currentPage, lastPage, total, perPage } } and page with
// page and limit; work entries take from and to (YYYY-MM-DD, both kept).
// Ids are UUIDs. One 429 on the way.

const ORIGIN = 'https://api-eu1.sesametime.com';
const TOKEN = 'sesame_recorded_token';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const uuid = (p, k) => `${p}0000000-0000-4000-8000-${String(k).padStart(12, '0')}`;

const createSesameApi = () => {
  let calls = 0;
  const employees = [];
  for (let k = 1; k <= 130; k += 1) employees.push({ id: uuid('e', k), companyId: uuid('c', 1), firstName: `Lucia ${k}`, lastName: 'Gomez', email: `lucia${k}@co.example`, code: `E${k}`, status: k % 10 ? 'active' : 'inactive', gender: null, jobChargeName: 'Support', contractId: null, createdAt: iso(T0 - 50 * D), updatedAt: iso(T0) });
  const entry = (k) => ({ id: uuid('w', k), employee: { id: uuid('e', 1 + (k % 4)), firstName: 'Lucia', lastName: 'Gomez' }, workEntryType: 'work', workEntryIn: { date: iso(T0 + k * D + 9 * H), coordinates: null }, workEntryOut: k === 49 ? null : { date: iso(T0 + k * D + 17 * H), coordinates: null }, workedSeconds: k === 49 ? 0 : 28800, createdAt: iso(T0 + k * D + 9 * H), updatedAt: iso(T0 + k * D + 17 * H) });
  const entries = [];
  for (let k = 0; k < 50; k += 1) entries.push(entry(k));
  const lists = {
    '/core/v3/employees': () => employees,
    '/core/v3/departments': () => [1, 2, 3].map((k) => ({ id: uuid('d', k), companyId: uuid('c', 1), name: `Dept ${k}`, createdAt: iso(T0), updatedAt: iso(T0) })),
    '/core/v3/offices': () => [{ id: uuid('o', 1), companyId: uuid('c', 1), name: 'Valencia', address: 'Calle 1', latitude: 39.47, longitude: -0.38, radius: 100, createdAt: iso(T0), updatedAt: iso(T0) }],
  };
  const page = (rows, q) => {
    const limit = Number(q.get('limit') || 20);
    const n = Number(q.get('page') || 1);
    const last = Math.max(1, Math.ceil(rows.length / limit));
    return { json: { data: rows.slice((n - 1) * limit, n * limit), meta: { currentPage: n, lastPage: last, total: rows.length, perPage: limit } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (lists[req.path]) return page(lists[req.path](), req.query);
    if (req.path !== '/schedule/v1/work-entries') return { status: 404, json: { message: 'Not found' } };
    const from = req.query.get('from');
    const to = req.query.get('to');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 422, json: { message: 'from and to are required' } };
    return page(entries.filter((e) => e.workEntryIn.date.slice(0, 10) >= from && e.workEntryIn.date.slice(0, 10) <= to), req.query);
  };
  const advance = () => {
    entries[49] = { ...entry(49), workEntryOut: { date: iso(T0 + 49 * D + 18 * H), coordinates: null }, workedSeconds: 32400 };
    entries.push(entry(52));
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createSesameApi, ORIGIN };
