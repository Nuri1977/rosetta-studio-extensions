'use strict';
// Recorded Helpjuice API v3 for the tests, written by hand in the shape of
// Helpjuice's API documentation (help.helpjuice.com/api-v3); NOT captured
// from a real account. Every name in it is made up.
//
// The key goes in the Authorization header, on <account>.helpjuice.com.
// Lists take page and limit (at most 1000) and answer { meta: { current,
// limit, total_pages, total_count }, <articles|categories|users> }.
// /articles takes updated_since.

const ORIGIN = 'https://acme.helpjuice.com';
const KEY = 'helpjuice-recorded-key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createHelpjuiceApi = () => {
  let calls = 0;
  const articles = [];
  const add = (k) => articles.push({ id: 400 + k, name: `How to ${k}`, codename: `how-to-${k}`, description: `Steps for ${k}`, accessibility: k % 6 ? 1 : 0, published: k % 8 !== 0, views: k * 3, url: `https://acme.helpjuice.com/${400 + k}-how-to-${k}`, keywords: [], categories: [{ id: 10 + (k % 3) }], answer: { body: `<p>Do ${k}</p>`, body_txt: `Do ${k}`, format: 'html' }, created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + k * 3600000) });
  for (let k = 0; k < 210; k += 1) add(k);
  const categories = [0, 1, 2].map((k) => ({ id: 10 + k, name: `Topic ${k}`, codename: `topic-${k}`, description: '', accessibility: 1, parent_id: k ? 10 : null, published_questions: 60, draft_questions: 10, url: `https://acme.helpjuice.com/topic-${k}`, created_at: iso(T0), updated_at: iso(T0) }));
  const users = [{ id: 1, email: 'ada@acme.example', name: 'Ada Lee', first_name: 'Ada', last_name: 'Lee', role_id: 1, created_at: iso(T0), updated_at: iso(T0) }, { id: 2, email: 'bo@acme.example', name: 'Bo Ray', first_name: 'Bo', last_name: 'Ray', role_id: 2, created_at: iso(T0), updated_at: iso(T0) }];
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const name = req.path.replace('/api/v3/', '');
    let all = { articles, categories, users }[name];
    if (!all) return { status: 404, json: { error: 'Not found' } };
    const since = req.query.get('updated_since');
    if (name === 'articles' && since) all = all.filter((a) => a.updated_at >= since);
    const limit = Math.min(Number(req.query.get('limit') || 25), 1000);
    const page = Number(req.query.get('page') || 1);
    return { json: { meta: { current: page, limit, total_pages: Math.max(1, Math.ceil(all.length / limit)), total_count: all.length }, [name]: all.slice((page - 1) * limit, page * limit) } };
  };
  return { key: KEY, handler, advance: () => { add(210); articles[9].name = 'How to 9, edited'; articles[9].updated_at = iso(T0 + 500 * 3600000); } };
};

module.exports = { createHelpjuiceApi, ORIGIN };
