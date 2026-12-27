'use strict';
// Recorded Kontent.ai Delivery API for the tests, written by hand in the shape
// of its reference (kontent.ai/learn, Delivery REST API: items, types,
// taxonomies, languages); NOT captured from a real environment. All content in
// it is made up.
//
// Lists answer { <list>, pagination: { skip, limit, count, total_count,
// next_page } }, paged with skip and limit. Items take filters such as
// system.last_modified[gt]=… and order=system.last_modified[asc]. A bearer
// Delivery API key is needed only when secure access is on (it is here).

const ENV = '8d2f4c1e-0000-4000-8000-0000000000aa';
const ORIGIN = 'https://deliver.kontent.ai';
const KEY = 'ew0KICAiYWxnIjoiSFMyNTYi.recorded';

const createKontentApi = () => {
  let calls = 0;
  const item = (id, name, type, mod) => ({ system: { id, name, codename: name.toLowerCase().replace(/\W+/g, '_'), language: 'en-US', type, collection: 'default', sitemap_locations: [], last_modified: mod, workflow: 'default', workflow_step: 'published' }, elements: { title: { type: 'text', name: 'Title', value: name } } });
  const items = [item('a1', 'Coffee guide', 'article', '2026-12-01T10:00:00.0000000Z'), item('a2', 'Tea basics', 'article', '2026-12-05T10:00:00.0000000Z'), item('p1', 'Home', 'page', '2026-12-10T10:00:00.0000000Z')];
  const types = [{ system: { id: 't1', name: 'Article', codename: 'article', last_modified: '2026-11-01T09:00:00Z' }, elements: { title: { type: 'text', name: 'Title' } } }, { system: { id: 't2', name: 'Page', codename: 'page', last_modified: '2026-11-02T09:00:00Z' }, elements: {} }];
  const taxonomies = [{ system: { id: 'x1', name: 'Topics', codename: 'topics', last_modified: '2026-11-03T09:00:00Z' }, terms: [{ name: 'Drinks', codename: 'drinks', terms: [] }] }];
  const languages = [{ system: { id: 'l1', name: 'English (United States)', codename: 'en-US' } }, { system: { id: 'l2', name: 'German', codename: 'de-DE' } }];
  const list = (name, all, req) => {
    const skip = Number(req.query.get('skip') || 0);
    const limit = Math.min(Number(req.query.get('limit') || 1000), 1000);
    const page = all.slice(skip, skip + limit);
    const more = skip + limit < all.length;
    return { json: { [name]: page, ...(name === 'items' ? { modular_content: {} } : {}), pagination: { skip, limit, count: page.length, total_count: all.length, next_page: more ? `${ORIGIN}/${ENV}/${name}?skip=${skip + limit}&limit=${limit}` : '' } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Missing or invalid access token.', request_id: 'r1', error_code: 6, specific_code: 0 } };
    const p = req.path.replace(`/${ENV}`, '');
    if (!req.path.startsWith(`/${ENV}/`)) return { status: 404, json: { message: 'Project not found.', error_code: 105 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests.' } };
    switch (p) {
      case '/items': {
        const gt = req.query.get('system.last_modified[gt]');
        let all = items.filter((i) => !gt || Date.parse(i.system.last_modified) > Date.parse(gt));
        if (req.query.get('order') === 'system.last_modified[asc]') all = all.sort((a, b) => Date.parse(a.system.last_modified) - Date.parse(b.system.last_modified));
        return list('items', all, req);
      }
      case '/types': return list('types', types, req);
      case '/taxonomies': return list('taxonomies', taxonomies, req);
      case '/languages': return list('languages', languages, req);
      default: return { status: 404, json: { message: 'Not found.' } };
    }
  };
  const advance = () => {
    items[0] = { ...items[0], system: { ...items[0].system, name: 'Coffee guide (2027)', last_modified: '2026-12-20T10:00:00.0000000Z' } };
  };
  return { handler, key: KEY, env: ENV, advance };
};

module.exports = { createKontentApi, ORIGIN };
