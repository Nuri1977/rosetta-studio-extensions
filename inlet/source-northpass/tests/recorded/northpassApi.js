'use strict';
// Recorded Northpass API (v2) for the tests, written by hand in the shape of
// Northpass' API reference (developers.northpass.com); NOT captured from a
// real academy. Every name in it is made up.
//
// X-Api-Key header on api.northpass.com/v2. Lists take page and limit and
// answer JSON:API { links: { self, next? }, data: [{ type, id, attributes,
// relationships, links }] }; next is left out on the last page. Errors are
// { errors: [{ title, detail }] }; one 429 on the way.

const ORIGIN = 'https://api.northpass.com';
const KEY = 'np_recorded_key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const uuid = (p, k) => `${p}0000000-0000-4000-8000-${String(k).padStart(12, '0')}`;

const createNorthpassApi = () => {
  let calls = 0;
  const data = { people: [], courses: [], groups: [], learning_paths: [] };
  const addPerson = (k) => data.people.push({ type: 'people', id: uuid('a', k), attributes: { activated_at: k % 4 ? iso(T0 + k * 60000) : null, created_at: iso(T0 + k * 60000), custom_avatar_url: null, disabled: k % 10 === 9, email: `learner${k}@example.com`, first_name: `Learner`, full_name: `Learner ${k}`, last_name: `${k}`, name: `Learner ${k}`, registration_status: k % 4 ? 'registered' : 'invited', unsubscribed: false, updated_at: iso(T0 + k * 60000) }, links: { self: { href: `${ORIGIN}/v2/people/${uuid('a', k)}`, methods: ['get'] } }, relationships: { partnerships: { data: [{ type: 'partnerships', id: uuid('c', k) }] }, school: { data: { type: 'schools', id: uuid('d', 1) } }, groups: { data: k % 2 ? [{ type: 'groups', id: uuid('b', 1) }] : [] } } });
  for (let k = 0; k < 230; k += 1) addPerson(k);
  for (let k = 0; k < 7; k += 1) data.courses.push({ type: 'courses', id: uuid('e', k), attributes: { name: `Course ${k}`, credential_achievement_count: k, enrollments_count: k * 10, list_image_url: `https://cdn.example.com/c${k}.png`, permalink: `course-${k}`, created_at: iso(T0), updated_at: iso(T0 + k * 1000), status: k === 6 ? 'draft' : 'live', unpublished_changes: k === 2, dependent_course_names: k === 3 ? ['Course 1'] : [], short_description: 'Short', full_description: '<p>Long</p>', ribbon: null }, links: {}, relationships: {} });
  for (let k = 1; k <= 3; k += 1) data.groups.push({ type: 'groups', id: uuid('b', k), attributes: { name: `Group ${k}`, memberships_count: k * 5, membership_count: k * 5, created_at: iso(T0), updated_at: iso(T0), group_enrollment_link: `https://academy.example.com/g/${k}` }, links: {} });
  for (let k = 1; k <= 2; k += 1) data.learning_paths.push({ type: 'learning_paths', id: uuid('f', k), attributes: { name: `Path ${k}`, description: 'A path', picture_url: null, navigation_mode: 'free', learning_path_enrollment_link: `https://academy.example.com/lp/${k}`, share_learning_path_link: `https://academy.example.com/s/${k}`, updated_at: iso(T0), created_at: iso(T0) }, relationships: { credential: { data: k === 1 ? { type: 'credentials', id: uuid('9', 1) } : null } } });
  const page = (name, q) => {
    const limit = Math.min(Number(q.get('limit') || 25), 100);
    const n = Number(q.get('page') || 1);
    const rows = data[name];
    const links = { self: `${ORIGIN}/v2/${name}?page=${n}` };
    if (n * limit < rows.length) links.next = `${ORIGIN}/v2/${name}?page=${n + 1}&limit=${limit}`;
    return { json: { links, data: rows.slice((n - 1) * limit, n * limit), included: [] } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { errors: [{ title: 'Unauthorized', detail: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too Many Requests' }] } };
    const name = req.path.replace('/v2/', '');
    if (data[name]) return page(name, req.query);
    return { status: 404, json: { errors: [{ title: 'Not found' }] } };
  };
  return { key: KEY, handler, advance: () => { addPerson(230); data.people[1].attributes.full_name = 'Learner 1, renamed'; } };
};

module.exports = { createNorthpassApi, ORIGIN };
