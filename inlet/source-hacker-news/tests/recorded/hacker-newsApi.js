'use strict';
// Recorded Hacker News search answers for the tests, written by hand in the
// shape of the Hacker News search API documentation (hn.algolia.com/api);
// NOT captured from the real service. Every name in it is made up.
//
// search_by_date answers { hits, nbHits, page, nbPages, hitsPerPage } with
// hits newest first; numericFilters narrow created_at_i. Errors are
// { message, status }. One 429 on the way.

const ORIGIN = 'https://hn.algolia.com';
const T0 = Date.UTC(2026, 0, 1) / 1000;

const createHackerNewsApi = () => {
  let calls = 0;
  const items = [];
  const add = (tag, k, t) => items.push({ objectID: `${tag[0]}${k}`, title: tag === 'comment' ? null : `Show HN: Recorded ${tag} ${k}`, url: tag === 'story' ? `https://example.com/${k}` : null, author: `user${k % 30}`, points: tag === 'comment' ? null : k % 200, num_comments: tag === 'comment' ? null : k % 50, story_text: null, comment_text: tag === 'comment' ? `<p>Nice duckdb ${k}</p>` : null, story_id: tag === 'comment' ? 1000 + (k % 40) : null, story_title: null, parent_id: tag === 'comment' ? 1000 + (k % 40) : null, created_at: new Date(t * 1000).toISOString(), created_at_i: t, _tags: [tag, `author_user${k % 30}`] });
  for (let k = 1; k <= 300; k += 1) add('story', k, T0 - k * 1700);
  for (let k = 1; k <= 900; k += 1) add('comment', k, T0 - k * 500);
  for (let k = 1; k <= 12; k += 1) add('job', k, T0 - k * 36000);
  for (let k = 1; k <= 2; k += 1) add('poll', k, T0 - k * 100000);
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', status: 429 } };
    if (req.path !== '/api/v1/search_by_date') return { status: 404, json: { message: 'Not Found', status: 404 } };
    const q = req.query.get('query');
    if (q && q.length > 50) return { status: 400, json: { message: 'Query too long', status: 400 } };
    let from = -Infinity; let to = Infinity;
    for (const f of (req.query.get('numericFilters') || '').split(',').filter(Boolean)) {
      const m = f.match(/^created_at_i(>=|<)(\d+)$/);
      if (!m) return { status: 400, json: { message: `Invalid numericFilters: ${f}`, status: 400 } };
      if (m[1] === '>=') from = Number(m[2]); else to = Number(m[2]);
    }
    const tag = req.query.get('tags');
    const rows = items.filter((h) => h._tags[0] === tag && h.created_at_i >= from && h.created_at_i < to && (!q || JSON.stringify(h).includes(q))).sort((a, b) => b.created_at_i - a.created_at_i);
    const per = Number(req.query.get('hitsPerPage') || 20);
    return { json: { hits: rows.slice(0, per), nbHits: rows.length, page: 0, nbPages: Math.min(1, Math.ceil(rows.length / per)), hitsPerPage: per, query: q || '', params: 'recorded' } };
  };
  const advance = () => { add('story', 999, T0 + 600); add('comment', 9999, T0 + 700); };
  return { handler, advance };
};

module.exports = { createHackerNewsApi, ORIGIN };
