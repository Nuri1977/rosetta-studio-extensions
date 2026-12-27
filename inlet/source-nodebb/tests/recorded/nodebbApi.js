'use strict';
// Recorded NodeBB API for the tests, written by hand in the shape of NodeBB's
// API documentation (docs.nodebb.org/api, read and write APIs); NOT captured
// from a real forum. Every topic, post and user in it is made up.
//
// Bearer token from Settings → API Access. Read API pages are ?page=N with
// pagination { currentPage, pageCount }. Times are milliseconds.

const ORIGIN = 'https://forum.example.com';
const TOKEN = 'nodebb-recorded-token';

const createNodebbApi = () => {
  let calls = 0;
  const ms = (iso) => Date.parse(iso);
  const categories = [{ cid: 1, name: 'Announcements', description: 'News', slug: '1/announcements', parentCid: 0, order: 1, disabled: 0, link: '', icon: 'fa-bullhorn', topic_count: 1, post_count: 2, totalTopicCount: 1, totalPostCount: 2, children: [] }, { cid: 2, name: 'Help', description: 'Ask here', slug: '2/help', parentCid: 0, order: 2, disabled: 0, link: '', icon: 'fa-question', topic_count: 1, post_count: 1, totalTopicCount: 2, totalPostCount: 2, children: [{ cid: 3, name: 'Install', slug: '3/install' }] }];
  const user = (uid, username) => ({ uid, username, userslug: username, picture: null, status: 'online', postcount: 3, reputation: 2, banned: false, joindate: ms('2026-01-01T00:00:00Z'), lastonline: ms('2026-12-20T10:00:00Z'), 'icon:text': username[0].toUpperCase() });
  const users = [user(1, 'admin'), user(2, 'bea'), user(3, 'cem')];
  const topic = (tid, cid, title, last) => ({ tid, cid, uid: 1, title, slug: `${tid}/${title.toLowerCase().replace(/ /g, '-')}`, mainPid: tid * 10, postcount: 1, viewcount: 10, postercount: 1, upvotes: 1, downvotes: 0, votes: 1, deleted: 0, locked: 0, pinned: cid === 1 ? 1 : 0, tags: [{ value: 'welcome', valueEscaped: 'welcome', score: 1 }], timestamp: ms('2026-12-01T10:00:00Z'), lastposttime: ms(last), user: { uid: 1, username: 'admin' }, category: { cid, name: 'x' } });
  const topics = [topic(1, 1, 'Welcome', '2026-12-10T10:00:00Z'), topic(2, 2, 'Cannot log in', '2026-12-19T10:00:00Z')];
  const post = (pid, tid, uid, at) => ({ pid, tid, uid, content: `<p>Post ${pid}</p>`, index: pid % 10, votes: 0, upvotes: 0, downvotes: 0, deleted: 0, timestamp: ms(at), edited: 0, user: { uid, username: users[uid - 1].username } });
  const posts = { 1: [post(10, 1, 1, '2026-12-01T10:00:00Z'), post(11, 1, 2, '2026-12-10T10:00:00Z')], 2: [post(20, 2, 3, '2026-12-01T10:00:00Z'), post(21, 2, 1, '2026-12-19T10:00:00Z')] };
  const groups = [{ name: 'administrators', slug: 'administrators', description: 'Forum admins', memberCount: 1, private: 1, hidden: 0, system: 1, userTitle: 'Admin', createtime: ms('2026-01-01T00:00:00Z') }];
  const tags = [{ value: 'welcome', valueEscaped: 'welcome', score: 2 }];
  const paged = (req, key, all, per = 2) => {
    const p = Number(req.query.get('page') || 1);
    const pageCount = Math.max(1, Math.ceil(all.length / per));
    return { json: { [key]: all.slice((p - 1) * per, p * per), pagination: { currentPage: p, pageCount, rel: [], pages: [] } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { status: { code: 'not-authorised', message: 'A valid login session was not found. Please log in and try again.' }, response: {} } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    if (req.path === '/api/v3/ping' && req.method === 'POST') return { json: { status: { code: 'ok', message: 'OK' }, response: { uid: 1 } } };
    if (req.path === '/api/categories') return { json: { categories, title: 'Categories' } };
    if (req.path === '/api/recent') return paged(req, 'topics', [...topics].sort((a, b) => b.lastposttime - a.lastposttime), 1);
    if (req.path === '/api/users') return paged(req, 'users', users);
    if (req.path === '/api/groups') return { json: { groups, allowGroupCreation: false } };
    if (req.path === '/api/tags') return { json: { tags, displayTagSearch: true } };
    const m = req.path.match(/^\/api\/topic\/(\d+)$/);
    if (m && posts[m[1]]) return paged(req, 'posts', posts[m[1]], 1);
    return { status: 404, json: { status: { code: 'not-found', message: 'Not Found' } } };
  };
  const advance = () => {
    posts[2].push(post(22, 2, 2, '2026-12-21T10:00:00Z'));
    topics[1].lastposttime = ms('2026-12-21T10:00:00Z');
    topics[1].postcount = 3;
    topics.push(topic(3, 2, 'Dark mode', '2026-12-21T11:00:00Z'));
    posts[3] = [post(30, 3, 3, '2026-12-21T11:00:00Z')];
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createNodebbApi, ORIGIN };
