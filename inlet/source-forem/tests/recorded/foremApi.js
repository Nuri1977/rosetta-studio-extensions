'use strict';
// Recorded Forem API (v1) for the tests, written by hand in the shape of the
// Forem API documentation (developers.forem.com/api/v1); NOT captured from a
// real account. Every name in it is made up.
//
// api-key header on https://dev.to/api, with accept
// application/vnd.forem.api-v1+json. Lists take page and per_page and answer
// a plain list. /comments?a_id= answers an article's whole comment tree.
// Errors are { error, status }; one 429.

const ORIGIN = 'https://dev.to';
const KEY = 'forem_recorded_key';

const createForemApi = () => {
  let calls = 0;
  const articles = [];
  const addArticle = (k) => articles.push({ type_of: 'article', id: 1000 + k, title: `Post ${k}`, description: 'About things', published: k % 10 !== 9, published_at: k % 10 !== 9 ? '2026-05-01T10:00:00Z' : null, slug: `post-${k}`, path: `/ana/post-${k}`, url: `https://dev.to/ana/post-${k}`, canonical_url: `https://dev.to/ana/post-${k}`, cover_image: null, tag_list: ['javascript', 'webdev'], comments_count: k < 3 ? 2 : 0, public_reactions_count: k, positive_reactions_count: k, page_views_count: 10 * k, reading_time_minutes: 3, body_markdown: '...', user: { name: 'Ana', username: 'ana' }, organization: k === 0 ? { username: 'acme' } : undefined });
  for (let k = 0; k < 120; k += 1) addArticle(k);
  const comments = (aid) => [{ type_of: 'comment', id_code: `c${aid}a`, created_at: '2026-05-02T10:00:00Z', body_html: '<p>Nice</p>', user: { username: 'bob' }, children: [{ type_of: 'comment', id_code: `c${aid}b`, created_at: '2026-05-02T11:00:00Z', body_html: '<p>Thanks</p>', user: { username: 'ana' }, children: [] }] }];
  const followers = [{ type_of: 'user_follower', id: 7, created_at: '2026-04-01T10:00:00Z', user_id: 70, name: 'Bob', path: '/bob', username: 'bob', profile_image: 'https://example.com/bob.png' }];
  const reading = [{ type_of: 'readinglist', id: 8, status: 'valid', created_at: '2026-04-02T10:00:00Z', article: { id: 555, title: 'Other post', url: 'https://dev.to/carl/other', user: { username: 'carl' } } }];
  const page = (req, all) => {
    const size = Number(req.query.get('per_page') || 30);
    const n = Number(req.query.get('page') || 1);
    return { json: all.slice((n - 1) * size, n * size) };
  };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { error: 'unauthorized', status: 401 } };
    if (req.headers.accept !== 'application/vnd.forem.api-v1+json') return { status: 400, json: { error: 'accept header', status: 400 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit reached, try again in 1 seconds', status: 429 } };
    if (req.path === '/api/users/me') return { json: { type_of: 'user', id: 1, username: 'ana', name: 'Ana' } };
    if (req.path === '/api/articles/me/all') return page(req, articles);
    if (req.path === '/api/followers/users') return page(req, followers);
    if (req.path === '/api/readinglist') return page(req, reading);
    if (req.path === '/api/comments') {
      const a = articles.find((x) => String(x.id) === req.query.get('a_id'));
      return a ? { json: comments(a.id).slice(0, a.comments_count ? 1 : 0) } : { status: 404, json: { error: 'not found', status: 404 } };
    }
    return { status: 404, json: { error: 'not found', status: 404 } };
  };
  // A new article with comments.
  return { key: KEY, handler, advance: () => { addArticle(120); articles[120].comments_count = 2; } };
};

module.exports = { createForemApi, ORIGIN };
