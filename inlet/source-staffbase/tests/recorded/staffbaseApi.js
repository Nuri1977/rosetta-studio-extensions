'use strict';
// Recorded Staffbase API for the tests, written by hand in the shape of
// Staffbase's API documentation (developers.staffbase.com); NOT captured
// from a real app. Every name in it is made up.
//
// "Authorization: Basic <token>" on app.staffbase.com/api. Lists take limit
// (at most 100) and offset and answer { total, limit, offset, data: [...] }.
// Errors are { message }; one 429 on the way.

const ORIGIN = 'https://app.staffbase.com';
const TOKEN = 'c3RhZmZiYXNlX3JlY29yZGVk';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createStaffbaseApi = () => {
  let calls = 0;
  const st = { created: iso(T0), updated: iso(T0) };
  const users = [];
  for (let k = 1; k <= 140; k += 1) users.push({ id: `u${k}`, externalID: `E${k}`, firstName: 'Kim', lastName: `${k}`, status: k % 20 ? 'activated' : 'pending', locale: 'en_US', emails: [{ value: `kim${k}@co.example`, primary: true }], groupIDs: ['g1'], profile: { department: 'Ops', position: 'Barista' }, ...st });
  const posts = [1, 2, 3].map((k) => ({ id: `p${k}`, channelID: 'c1', authorID: 'u1', published: iso(T0 + k * H), contents: { en_US: { title: `News ${k}`, teaser: 'Read this', content: '<p>Hello</p>' } }, ...st }));
  const lists = {
    '/api/users': users,
    '/api/posts': posts,
    '/api/channels': [{ id: 'c1', spaceID: 's1', contents: { en_US: { title: 'Company news' } }, ...st }],
    '/api/spaces': [{ id: 's1', name: 'Everyone', ...st }],
    '/api/groups': [{ id: 'g1', name: 'All staff', type: 'static', externalID: null, ...st }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${TOKEN}`) return { status: 401, json: { message: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const rows = lists[req.path];
    if (!rows) return { status: 404, json: { message: 'Not found' } };
    const limit = Math.min(Number(req.query.get('limit') || 10), 100);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { total: rows.length, limit, offset, data: rows.slice(offset, offset + limit) } };
  };
  const advance = () => {
    posts.push({ ...posts[0], id: 'p9', published: iso(T0 + 50 * H) });
    users[1].lastName = 'Renamed';
  };
  return { token: TOKEN, handler, advance };
};

module.exports = { createStaffbaseApi, ORIGIN };
