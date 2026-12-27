'use strict';
// Recorded Flarum JSON:API for the tests, written by hand in the shape of
// Flarum's API documentation (docs.flarum.org/rest-api); NOT captured from a
// real forum. Every name in it is made up.
//
// "Authorization: Token <key>; userId=<id>" on <forum>/api. Lists take
// page[offset] and page[limit] (at most 50) and answer { links: { first,
// next }, data: [{ type, id, attributes, relationships }] }, next an absolute
// link. /users needs a user who may view the user list; a guest gets 401.
// /tags answers every tag at once. Errors are { errors: [{ status, code,
// detail }] }; one 429.

const ORIGIN = 'https://forum.example.com';
const KEY = 'flarum_recorded_key';

const createFlarumApi = () => {
  let calls = 0;
  const one = (type, id) => ({ data: { type, id: String(id) } });
  const discussions = [];
  const posts = [];
  const addDiscussion = (k) => {
    const id = 10 + k;
    discussions.push({ type: 'discussions', id: String(id), attributes: { title: `Question ${k}`, slug: `${id}-question-${k}`, commentCount: 2, participantCount: 1, createdAt: `2026-03-${String(1 + (k % 28)).padStart(2, '0')}T10:00:00+00:00`, lastPostedAt: '2026-04-01T10:00:00+00:00', lastPostNumber: 2, isSticky: k === 0, isLocked: false, isHidden: false, hiddenAt: null }, relationships: { user: one('users', 1), lastPostedUser: one('users', 2), tags: { data: [{ type: 'tags', id: '1' }] } } });
    for (let p = 1; p <= 2; p += 1) posts.push({ type: 'posts', id: String(id * 10 + p), attributes: { number: p, createdAt: '2026-03-01T10:00:00+00:00', contentType: 'comment', contentHtml: `<p>Post ${p}</p>`, editedAt: null, isHidden: false }, relationships: { discussion: one('discussions', id), user: one('users', p) } });
  };
  for (let k = 0; k < 60; k += 1) addDiscussion(k);
  const users = [1, 2].map((id) => ({ type: 'users', id: String(id), attributes: { username: id === 1 ? 'admin' : 'ana', displayName: id === 1 ? 'Admin' : 'Ana', avatarUrl: null, slug: id === 1 ? 'admin' : 'ana', joinTime: '2026-01-01T10:00:00+00:00', discussionCount: 30, commentCount: 60, lastSeenAt: '2026-12-01T10:00:00+00:00', isEmailConfirmed: true, email: `${id === 1 ? 'admin' : 'ana'}@acme.example` } }));
  const tags = [{ type: 'tags', id: '1', attributes: { name: 'General', description: 'Talk', slug: 'general', color: '#888', icon: 'fas fa-comments', position: 0, isHidden: false, isRestricted: false, isPrimary: true, discussionCount: 60, lastPostedAt: '2026-04-01T10:00:00+00:00' }, relationships: {} }, { type: 'tags', id: '2', attributes: { name: 'Help', slug: 'help', color: null, position: null, isHidden: false, isRestricted: false, discussionCount: 0 }, relationships: { parent: one('tags', 1) } }];
  const page = (req, all) => {
    const offset = Number(req.query.get('page[offset]') || 0);
    const limit = Math.min(50, Number(req.query.get('page[limit]') || 20));
    const links = { first: `${ORIGIN}${req.path}` };
    if (offset + limit < all.length) {
      const q = new URLSearchParams(req.query);
      q.set('page[offset]', String(offset + limit));
      links.next = `${ORIGIN}${req.path}?${q}`;
    }
    return { json: { links, data: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    const authed = req.headers.authorization === `Token ${KEY}; userId=1`;
    if (req.path === '/api/users' && !authed) return { status: 401, json: { errors: [{ status: '401', code: 'not_authenticated' }] } };
    if (!authed) return { status: 400, json: { errors: [{ status: '400', code: 'unexpected guest' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', code: 'too_many_requests' }] } };
    if (req.path === '/api/discussions') return page(req, discussions);
    if (req.path === '/api/posts') return page(req, posts);
    if (req.path === '/api/users') return page(req, users);
    if (req.path === '/api/tags') return { json: { data: tags } };
    return { status: 404, json: { errors: [{ status: '404', code: 'not_found' }] } };
  };
  // A new discussion with two posts.
  return { key: KEY, handler, advance: () => addDiscussion(60) };
};

module.exports = { createFlarumApi, ORIGIN };
