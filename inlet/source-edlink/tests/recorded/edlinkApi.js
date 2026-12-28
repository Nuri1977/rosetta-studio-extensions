'use strict';
// Recorded Edlink Graph API (v2) for the tests, written by hand in the shape
// of Edlink's API reference (ed.link/docs); NOT captured from a real
// integration. Every name in it is made up.
//
// Bearer integration token on ed.link/api/v2/graph. Lists take $first and
// answer { $request, $data, $next? }; $next is a full address carrying a
// $cursor that keeps the page size, left out on the last page. Errors are
// { $errors: [{ code, message }] }; one 429 on the way.

const ORIGIN = 'https://ed.link';
const KEY = 'edlink_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const id = (p, k) => `${p}0000000-0000-4000-8000-${String(k).padStart(12, '0')}`;
const m = (k) => ({ created_date: iso(T0 + k * 60000), updated_date: iso(T0 + k * 60000), identifiers: [{ type: 'sis', value: `S${k}` }], properties: {} });

const createEdlinkApi = () => {
  let calls = 0;
  const data = {
    districts: [{ id: id('d', 1), name: 'Valley District', locale: 'en', time_zone: 'America/Chicago', picture_url: null, location: { city: 'Springfield', state: 'IL' }, ...m(0) }],
    schools: [1, 2].map((k) => ({ id: id('a', k), name: `School ${k}`, district_id: id('d', 1), locale: 'en', time_zone: 'America/Chicago', picture_url: null, grade_levels: ['09', '10'], address: { city: 'Springfield' }, ...m(k) })),
    classes: [1, 2, 3].map((k) => ({ id: id('c', k), name: `Algebra ${k}`, description: null, state: k === 3 ? 'archived' : 'active', school_id: id('a', (k % 2) + 1), district_id: id('d', 1), course_id: id('e', 1), session_ids: [id('f', 1)], subjects: ['Mathematics'], grade_levels: ['09'], periods: ['1'], locale: 'en', time_zone: 'America/Chicago', picture_url: null, ...m(k) })),
    people: [],
    enrollments: [],
  };
  const addPerson = (k) => {
    data.people.push({ id: id('b', k), first_name: 'Student', middle_name: null, last_name: `${k}`, display_name: `Student ${k}`, picture_url: null, roles: [k < 3 ? 'teacher' : 'student'], email: `s${k}@valley.example.edu`, phone: null, locale: 'en', time_zone: 'America/Chicago', graduation_year: k < 3 ? null : 2029, grade_levels: k < 3 ? [] : ['09'], demographics: { races: [], homeless: false }, address: { city: 'Springfield' }, district_id: id('d', 1), school_ids: [id('a', 1)], product_ids: [], ...m(k) });
    data.enrollments.push({ id: id('9', k), role: k < 3 ? 'teacher' : 'student', primary: k < 3, state: 'active', start_date: '2026-08-20', end_date: null, class_id: id('c', (k % 3) + 1), section_id: null, person_id: id('b', k), ...m(k) });
  };
  for (let k = 0; k < 250; k += 1) addPerson(k);
  const page = (name, q) => {
    const cursor = q.get('$cursor');
    const [first, off] = cursor ? cursor.split('.').map(Number) : [Number(q.get('$first') || 100), 0];
    const rows = data[name];
    const body = { $request: 'r-1', $data: rows.slice(off, off + first) };
    if (off + first < rows.length) body.$next = `${ORIGIN}/api/v2/graph/${name}?$cursor=${first}.${off + first}`;
    return { json: body };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { $errors: [{ code: 'UNAUTHORIZED', message: 'Invalid integration token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { $errors: [{ code: 'RATE_LIMITED', message: 'Too many requests' }] } };
    const name = req.path.replace('/api/v2/graph/', '');
    if (data[name]) return page(name, req.query);
    return { status: 404, json: { $errors: [{ code: 'NOT_FOUND', message: 'Not found' }] } };
  };
  return { key: KEY, handler, advance: () => { addPerson(250); data.people[4].display_name = 'Student 4, renamed'; } };
};

module.exports = { createEdlinkApi, ORIGIN };
