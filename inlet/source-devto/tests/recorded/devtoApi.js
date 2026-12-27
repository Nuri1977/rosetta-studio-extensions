'use strict';
// Recorded DEV (Forem) API for the tests, written by hand in the shape of the
// Forem API v1 documentation (developers.forem.com); NOT captured from a real
// account. Every name in it is made up.
//
// api-key header on dev.to/api, with accept application/vnd.forem.api-v1+json.
// /users/me answers the user; /articles/me/all, /followers/users and
// /readinglist take page and per_page and answer bare lists. A refused key
// answers 401 { error, status }.

const ORIGIN = 'https://dev.to';
const KEY = 'devto_recorded_key';

const createDevtoApi = () => {
  let calls = 0;
  const articles = [];
  const add = (k) => articles.push({ type_of: 'article', id: 1500000 + k, title: `Notes on SQL, part ${k}`, description: 'A short note.', slug: `notes-on-sql-part-${k}-ab${k}`, path: `/ana/notes-on-sql-part-${k}-ab${k}`, url: `https://dev.to/ana/notes-on-sql-part-${k}-ab${k}`, canonical_url: `https://dev.to/ana/notes-on-sql-part-${k}-ab${k}`, published: k % 15 !== 0, published_at: k % 15 ? new Date(Date.UTC(2025, 0, 1) + k * 86400000 * 2).toISOString() : null, comments_count: k % 4, public_reactions_count: k % 9, positive_reactions_count: k % 9, page_views_count: 100 + k * 3, reading_time_minutes: 3 + (k % 5), tag_list: k % 2 ? ['sql', 'dbt'] : ['duckdb'], cover_image: null, body_markdown: `# Part ${k}\n\nText.`, user: { username: 'ana' }, organization: k % 10 === 0 ? { username: 'rosetta' } : undefined });
  for (let k = 0; k < 130; k += 1) add(k);
  const followers = Array.from({ length: 12 }, (_, i) => ({ type_of: 'user_follower', id: 900 + i, user_id: 4000 + i, name: `Reader ${i}`, username: `reader${i}`, path: `/reader${i}`, profile_image: `https://example.test/r${i}.png`, created_at: new Date(Date.UTC(2026, 1, 1) + i * 86400000).toISOString() }));
  const reading = [{ type_of: 'readinglist', id: 71, status: 'valid', created_at: '2026-03-01T10:00:00Z', article: { id: 222, title: 'Window functions', url: 'https://dev.to/ivo/window-functions', user: { username: 'ivo' } } }, { type_of: 'readinglist', id: 72, status: 'archived', created_at: '2026-03-02T10:00:00Z', article: { id: 223, title: 'Incremental models', url: 'https://dev.to/eva/incremental', user: { username: 'eva' } } }];
  const user = { type_of: 'user', id: 4242, username: 'ana', name: 'Ana Petrova', summary: 'Data engineer', location: 'Skopje', website_url: null, twitter_username: null, github_username: 'ana-p', joined_at: 'Mar 1, 2019', profile_image: 'https://example.test/ana.png' };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { error: 'unauthorized', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit reached, try again in 1 seconds', status: 429 } };
    if (req.path === '/api/users/me') return { json: user };
    const all = { '/api/articles/me/all': articles, '/api/followers/users': followers, '/api/readinglist': reading }[req.path];
    if (!all) return { status: 404, json: { error: 'not found', status: 404 } };
    const per = Math.min(Number(req.query.get('per_page') || 30), 1000);
    const page = Number(req.query.get('page') || 1);
    return { json: all.slice((page - 1) * per, page * per) };
  };
  return { key: KEY, handler, advance: () => { add(130); articles[3].page_views_count = 5000; } };
};

module.exports = { createDevtoApi, ORIGIN };
