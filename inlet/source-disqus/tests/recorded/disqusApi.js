'use strict';
// Recorded Disqus API (3.0) for the tests, written by hand in the shape of
// Disqus's API documentation (disqus.com/api/docs); NOT captured from a real
// forum. Every name in it is made up.
//
// api_key query parameter on disqus.com/api/3.0. Lists take forum, limit (at
// most 100) and cursor, and answer { code: 0, cursor: { hasNext, next },
// response: [...] }; listPosts takes since (Unix seconds) and order=asc.
// Times have no time zone (UTC). Errors are { code, response: text }; one
// 429 on the way.

const ORIGIN = 'https://disqus.com';
const KEY = 'disqus_recorded_key';
const at = (t) => new Date(t).toISOString().slice(0, 19);
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;

const createDisqusApi = () => {
  let calls = 0;
  const posts = [];
  const addPost = (k) => posts.push({ id: `${9000 + k}`, forum: 'demo', thread: `${100 + (k % 3)}`, parent: k % 4 ? null : 9000, message: '<p>Nice</p>', raw_message: `Comment ${k}`, createdAt: at(T0 + k * H), likes: k % 3, dislikes: 0, points: k % 3, numReports: 0, isApproved: true, isSpam: false, isDeleted: false, isFlagged: false, isHighlighted: k === 5, isEdited: false, author: k % 10 ? { id: `${k % 4}`, username: `kim${k % 4}`, name: `Kim ${k % 4}`, isAnonymous: false } : { name: 'Guest', isAnonymous: true } });
  for (let k = 0; k < 230; k += 1) addPost(k);
  const threads = [0, 1, 2].map((k) => ({ id: `${100 + k}`, forum: 'demo', title: `Post ${k}`, link: `https://blog.example/post-${k}`, slug: `post_${k}`, category: '7', author: '1', posts: 77, likes: 2, dislikes: 0, userScore: 0, isClosed: false, isDeleted: false, identifiers: [`post-${k}`], createdAt: at(T0) }));
  const users = [0, 1, 2, 3].map((k) => ({ id: `${k}`, username: `kim${k}`, name: `Kim ${k}`, profileUrl: `https://disqus.com/by/kim${k}/`, isAnonymous: false, isPrivate: false, isPowerContributor: false, reputation: 1.5, numPosts: 50, numLikesReceived: 4, location: '', joinedAt: at(T0 - 100 * H) }));
  const categories = [{ id: '7', forum: 'demo', title: 'General', order: 0, isDefault: true }];
  const lists = { '/api/3.0/forums/listPosts.json': () => posts, '/api/3.0/forums/listThreads.json': () => threads, '/api/3.0/forums/listUsers.json': () => users, '/api/3.0/forums/listCategories.json': () => categories };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 400, json: { code: 5, response: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 13, response: 'You have exceeded your hourly limit of requests' } };
    if (req.query.get('forum') !== 'demo') return { status: 400, json: { code: 2, response: 'Invalid argument, \'forum\': Unable to find forum' } };
    if (req.path === '/api/3.0/forums/details.json') return { json: { code: 0, response: { id: 'demo', name: 'Demo Blog' } } };
    const list = lists[req.path];
    if (!list) return { status: 404, json: { code: 1, response: 'Endpoint not found' } };
    let rows = list();
    const since = req.query.get('since');
    if (since) rows = rows.filter((p) => Date.parse(`${p.createdAt}Z`) >= Number(since) * 1000);
    const limit = Math.min(Number(req.query.get('limit') || 25), 100);
    const offset = Number((req.query.get('cursor') || '0:0:0').split(':')[0]);
    const page = rows.slice(offset, offset + limit);
    const hasNext = offset + limit < rows.length;
    return { json: { code: 0, cursor: { hasNext, hasPrev: offset > 0, next: hasNext ? `${offset + limit}:0:0` : null, prev: null, more: hasNext }, response: page } };
  };
  return { key: KEY, handler, advance: () => { addPost(300); users[1].name = 'Kim Renamed'; } };
};

module.exports = { createDisqusApi, ORIGIN };
