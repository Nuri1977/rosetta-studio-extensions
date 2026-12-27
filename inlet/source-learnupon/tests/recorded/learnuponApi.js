'use strict';
// Recorded LearnUpon API (v1) for the tests, written by hand in the shape of
// LearnUpon's API documentation (support.learnupon.com, API reference); NOT
// captured from a real portal. Every name in it is made up.
//
// HTTP basic auth (API username and password) on <portal>.learnupon.com/api/v1.
// Lists take page and answer { user: [...] } (users), { courses: [...] },
// { enrollments: [...] } or { groups: [...] }, 50 a page here, then an
// empty list. One 429 on the way.

const ORIGIN = 'https://acme.learnupon.com';
const USER = 'lu_recorded_user';
const PASS = 'lu_recorded_pass';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createLearnuponApi = () => {
  let calls = 0;
  const data = { user: [], enrollments: [],
    courses: [1, 2, 3].map((k) => ({ id: 10 + k, name: `Safety ${k}`, reference_code: `SAF${k}`, version: 1, published_status: 'published', course_status: 'active', number_of_modules: 4, credits: 1.5, duration: '1h', difficulty_level: 'beginner', sellable: false, price: null, keywords: 'safety', description_text: 'Basics', created_at: iso(T0) })),
    groups: [{ id: 1, title: 'New hires', description: null, number_of_members: 60, created_at: iso(T0), updated_at: iso(T0) }],
  };
  const addUser = (k) => data.user.push({ id: 100 + k, email: `ali${k}@acme.example`, username: `ali${k}`, first_name: 'Ali', last_name: `${k}`, language: 'en', user_type: 'learner', membership_type: 'Member', enabled: true, account_expires: null, sign_in_count: k, last_sign_in_at: iso(T0), created_at: iso(T0), CustomData: { team: 'Ops' } });
  for (let k = 0; k < 120; k += 1) addUser(k);
  for (let k = 0; k < 70; k += 1) data.enrollments.push({ id: 5000 + k, user_id: 100 + k, course_id: 11 + (k % 3), course_name: `Safety ${1 + (k % 3)}`, email: `ali${k}@acme.example`, enrollment_status: k % 2 ? 'completed' : 'in_progress', percentage: k % 2 ? 100 : 40, score: k % 2 ? 88.5 : null, is_mandatory: true, date_enrolled: iso(T0), date_started: iso(T0), date_completed: k % 2 ? iso(T0 + 86400000) : null, due_date: null });
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { message: 'Invalid username or password' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const name = req.path.replace('/api/v1/', '');
    const key = name === 'users' ? 'user' : name;
    const rows = data[key];
    if (!rows) return { status: 404, json: { message: 'Not found' } };
    const n = Number(req.query.get('page') || 1);
    return { json: { [key]: rows.slice((n - 1) * 50, n * 50) } };
  };
  return { user: USER, pass: PASS, handler, advance: () => { addUser(120); data.courses[0].name = 'Safety 1, renamed'; } };
};

module.exports = { createLearnuponApi, ORIGIN };
