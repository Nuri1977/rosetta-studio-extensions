'use strict';
// Recorded Skilljar API (v1) for the tests, written by hand in the shape of
// Skilljar's API reference (api.skilljar.com); NOT captured from a real
// organization. Every name in it is made up.
//
// HTTP basic sign-in with the API key as the user name on api.skilljar.com/v1
// (paths end in a slash). Lists answer { count, next, previous, results } with
// at most 100 per page; next is a full address, null on the last page. Errors
// are { detail }; one 429 on the way.

const ORIGIN = 'https://api.skilljar.com';
const KEY = 'sj_recorded_key';
const AUTH = `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createSkilljarApi = () => {
  let calls = 0;
  const users = [];
  const addUser = (k) => users.push({ id: `u${k}`, email: `learner${k}@example.com`, username: `learner${k}@example.com`, first_name: 'Learner', last_name: `${k}`, is_active: k % 10 !== 9, sso_id: k % 3 ? null : `sso-${k}`, domain: 'academy.example.com', groups: k % 2 ? ['g1'] : [], custom_attributes: { team: k % 2 ? 'Sales' : 'Support' }, date_joined: iso(T0 + k * 60000) });
  for (let k = 0; k < 215; k += 1) addUser(k);
  const courses = [1, 2, 3, 4].map((k) => ({ id: `c${k}`, title: `Course ${k}`, short_description: 'Short', lesson_count: k * 3, required_lesson_count: k * 2, tags: k === 1 ? ['onboarding'] : [] }));
  const domains = [{ name: 'academy.example.com', display_name: 'Academy', is_default: true }, { name: 'partners.example.com', display_name: 'Partners', is_default: false }];
  const published = {
    'academy.example.com': [1, 2, 3].map((k) => ({ id: `p${k}`, course: { id: `c${k}`, title: `Course ${k}`, lesson_count: k * 3, required_lesson_count: k * 2 }, slug: `course-${k}`, course_url: `https://academy.example.com/course-${k}`, hidden: k === 3, strict_enforce_group_visibility: false, registration_required: true, registration_starts_at: null, registration_ends_at: null, restrict_access_start_end_dates: false, allow_self_service_reenroll: true, unique_progress_per_enrollment: false, require_all_prerequisites: false, timezone: 'Europe/Skopje', offer: { id: `o${k}`, registration_open: true, registration_url: `https://academy.example.com/r/${k}`, price: { amount: k === 2 ? '49.00' : '0.00', currency_code: 'USD' } } })),
    'partners.example.com': [{ id: 'p9', course: { id: 'c4', title: 'Course 4' }, slug: 'course-4', course_url: 'https://partners.example.com/course-4', hidden: false, registration_required: false, timezone: 'UTC', offer: null }],
  };
  const page = (rows, url, q) => {
    const n = Number(q.get('page') || 1);
    const next = n * 100 < rows.length ? `${ORIGIN}${url}?page=${n + 1}` : null;
    return { json: { count: rows.length, next, previous: n > 1 ? `${ORIGIN}${url}?page=${n - 1}` : null, results: rows.slice((n - 1) * 100, n * 100) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/v1/users/') return page(users, req.path, req.query);
    if (req.path === '/v1/courses/') return page(courses, req.path, req.query);
    if (req.path === '/v1/domains/') return page(domains, req.path, req.query);
    const m = req.path.match(/^\/v1\/domains\/([^/]+)\/published-courses\/$/);
    if (m && published[m[1]]) return page(published[m[1]], req.path, req.query);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  return { key: KEY, handler, advance: () => { addUser(215); users[1].last_name = '1, renamed'; } };
};

module.exports = { createSkilljarApi, ORIGIN };
