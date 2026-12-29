'use strict';
// Recorded Clever API (v3.0) for the tests, written by hand in the shape of
// Clever's API documentation (dev.clever.com); NOT captured from a real
// district. Every name in it is made up.
//
// Bearer district token on api.clever.com/v3.0. Lists take limit and
// starting_after (records in id order) and answer { data: [{ data, uri }],
// links: [{ rel, uri }] }. Errors are { error }; one 429 on the way.

const ORIGIN = 'https://api.clever.com';
const KEY = 'clever_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const oid = (p, k) => `${p}${String(k).padStart(23, '0')}`;
const D = oid('d', 1);

const createCleverApi = () => {
  let calls = 0;
  const t = (k) => ({ created: iso(T0 + k * 60000), last_modified: iso(T0 + k * 60000) });
  const data = {
    districts: [{ id: D, name: 'Valley District', state: 'success', sis_type: 'oneroster', last_sync: iso(T0), launch_date: '2025-08-01', portal_url: 'https://clever.com/in/valley', login_methods: ['google'], district_contact: { name: { first: 'Pat', last: 'Lee' }, email: 'it@valley.example.edu' } }],
    schools: [1, 2].map((k) => ({ id: oid('a', k), district: D, name: `School ${k}`, sis_id: `S${k}`, state_id: null, nces_id: null, school_number: `${k}`, low_grade: '9', high_grade: '12', phone: null, location: { city: 'Springfield' }, principal: { name: 'Pat Lee' }, ...t(k) })),
    users: [],
    sections: [1, 2, 3].map((k) => ({ id: oid('c', k), district: D, school: oid('a', 1), name: `Algebra ${k}`, subject: 'math', grade: '9', period: `${k}`, course: oid('e', 1), term_id: oid('f', 1), sis_id: `SEC${k}`, teacher: oid('b', 0), teachers: [oid('b', 0)], students: [oid('b', 5), oid('b', 6)], ...t(k) })),
    courses: [{ id: oid('e', 1), district: D, name: 'Algebra I', number: 'MATH101' }],
    terms: [{ id: oid('f', 1), district: D, name: 'Fall 2026', start_date: '2026-08-20', end_date: '2026-12-20' }],
  };
  const addUser = (k) => data.users.push({ id: oid('b', k), district: D, email: `u${k}@valley.example.edu`, name: { first: 'User', middle: null, last: `${k}` }, roles: k < 3 ? { teacher: { school: oid('a', 1) } } : { student: { school: oid('a', 1), grade: '9' } }, legacy_id: null, ...t(k) });
  for (let k = 0; k < 250; k += 1) addUser(k);
  const page = (name, q) => {
    const limit = Math.min(Number(q.get('limit') || 100), 10000);
    const rows = data[name];
    const after = q.get('starting_after');
    const from = after ? rows.findIndex((r) => r.id === after) + 1 : 0;
    const chunk = rows.slice(from, from + limit);
    const links = [{ rel: 'self', uri: `/v3.0/${name}` }];
    if (chunk.length) links.push({ rel: 'next', uri: `/v3.0/${name}?starting_after=${chunk[chunk.length - 1].id}` });
    return { json: { data: chunk.map((r) => ({ data: r, uri: `/v3.0/${name}/${r.id}` })), links } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    const name = req.path.replace('/v3.0/', '');
    if (data[name]) return page(name, req.query);
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { addUser(250); data.users[4].name.last = '4, renamed'; } };
};

module.exports = { createCleverApi, ORIGIN };
