'use strict';
// Recorded Figshare answers for the tests, written by hand in the shape of
// the Figshare API v2 documentation (docs.figshare.com); NOT captured from
// the real service. Every item in it is made up.
//
// Lists are plain JSON arrays, paged with page and page_size, filtered with
// institution, group and published_since. A bad token is a 403 { message,
// code }. One 429 on the way.

const ORIGIN = 'https://api.figshare.com';
const DAY = 86400000;

const createFigshareApi = (now) => {
  let calls = 0;
  const items = { articles: [], collections: [], projects: [] };
  const article = (k, t) => ({ id: 20000000 + k, title: `Sample dataset ${k}`, doi: `10.6084/m9.figshare.${20000000 + k}.v1`, handle: '', url: `https://api.figshare.com/v2/articles/${20000000 + k}`, url_public_html: `https://sample.figshare.com/articles/dataset/${20000000 + k}`, url_public_api: `https://api.figshare.com/v2/articles/${20000000 + k}`, published_date: new Date(t).toISOString().replace('.000Z', 'Z'), thumb: '', defined_type: k % 3 ? 3 : 1, defined_type_name: k % 3 ? 'dataset' : 'figure', group_id: 30001, resource_doi: '', resource_title: '', timeline: { posted: new Date(t).toISOString(), firstOnline: new Date(t).toISOString(), revision: null } });
  for (let k = 1; k <= 250; k += 1) items.articles.push(article(k, now - (k % 25) * DAY - k * 60000));
  for (let k = 1; k <= 12; k += 1) items.collections.push({ id: 6000000 + k, title: `Sample collection ${k}`, doi: `10.6084/m9.figshare.c.${6000000 + k}`, handle: '', url: `https://api.figshare.com/v2/collections/${6000000 + k}`, published_date: new Date(now - k * 2 * DAY).toISOString(), timeline: { posted: new Date(now - k * 2 * DAY).toISOString(), revision: null } });
  for (let k = 1; k <= 5; k += 1) items.projects.push({ id: 100000 + k, title: `Sample project ${k}`, url: `https://api.figshare.com/v2/projects/${100000 + k}`, published_date: new Date(now - k * 7 * DAY).toISOString() });
  const handler = (req) => {
    calls += 1;
    if (req.headers.authorization && req.headers.authorization !== 'token sample-token') return { status: 403, json: { message: 'Invalid or expired token', code: 'Forbidden' } };
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', code: 'TooManyRequests' } };
    const kind = req.path.replace('/v2/', '');
    if (items[kind]) {
      if (req.query.get('institution') !== '77') return { json: [] };
      const since = Date.parse(`${req.query.get('published_since') || '1970-01-01'}T00:00:00Z`);
      const size = Math.min(Number(req.query.get('page_size') || 10), 1000); const page = Number(req.query.get('page') || 1);
      const all = items[kind].filter((a) => Date.parse(a.published_date) >= since).sort((a, b) => Date.parse(a.published_date) - Date.parse(b.published_date));
      return { json: all.slice((page - 1) * size, page * size) };
    }
    if (req.path === '/v2/categories') return { json: [{ id: 1, title: 'Biological Sciences', parent_id: 0, path: '/1', source_id: '31', taxonomy_id: 10 }, { id: 2, title: 'Genetics', parent_id: 1, path: '/1/2', source_id: '3105', taxonomy_id: 10 }, { id: 3, title: 'Physical Sciences', parent_id: 0, path: '/3', source_id: '51', taxonomy_id: 10 }, { id: 4, title: 'Astronomy', parent_id: 3, path: '/3/4', source_id: '5101', taxonomy_id: 10 }] };
    if (req.path === '/v2/licenses') return { json: [{ value: 1, name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }, { value: 2, name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }, { value: 3, name: 'MIT', url: 'https://opensource.org/licenses/MIT' }] };
    return { status: 404, json: { message: 'Not found', code: 'NotFound' } };
  };
  const advance = () => { items.articles.push(article(251, now)); };
  return { handler, advance };
};

module.exports = { createFigshareApi, ORIGIN };
