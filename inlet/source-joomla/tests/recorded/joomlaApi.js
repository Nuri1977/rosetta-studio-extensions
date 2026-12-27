'use strict';
// Recorded Joomla Web Services API for the tests, written by hand in the shape
// of Joomla's API documentation (manual.joomla.org, Joomla Core APIs); NOT
// captured from a real site. Every record in it is made up.
//
// X-Joomla-Token header. JSON:API answers { links: { self, next, last },
// data: [{ type, id, attributes, relationships }], meta: { total-pages } },
// paged with page[limit] and page[offset].

const ORIGIN = 'https://joomla.example.com';
const TOKEN = 'c2hhMjU2OjQyMjpyZWNvcmRlZA==';

const createJoomlaApi = () => {
  let calls = 0;
  const article = (n, title) => ({ type: 'articles', id: String(n), attributes: { id: n, asset_id: 90 + n, title, alias: title.toLowerCase().replace(/\W+/g, '-'), state: 1, access: 1, created: '2026-12-01 09:00:00', created_by_alias: '', modified: '2026-12-02 09:00:00', featured: n === 1 ? 1 : 0, language: '*', hits: n * 10, publish_up: '2026-12-01 09:00:00', publish_down: null, note: '', images: { image_intro: '' }, metakey: '', metadesc: '', metadata: { robots: '' }, version: 1, typeAlias: 'com_content.article', text: `<p>${title}</p>`, tags: [] }, relationships: { category: { data: { type: 'categories', id: '2' } }, created_by: { data: { type: 'users', id: '42' } }, modified_by: { data: { type: 'users', id: '42' } }, tags: { data: [] } } });
  const data = {
    '/content/articles': [article(1, 'Welcome'), article(2, 'Opening hours'), article(3, 'Summer sale')],
    '/content/categories': [{ type: 'categories', id: '2', attributes: { id: 2, title: 'Uncategorised', alias: 'uncategorised', note: '', published: 1, access: 1, checked_out: null, created_user_id: 42, path: 'uncategorised', parent_id: 1, level: 1, lft: 1, rgt: 2, language: '*', language_title: null, description: '', hits: 0, created_time: '2026-11-01 09:00:00', modified_time: '2026-11-01 09:00:00', count_published: 3, params: { layout: '' } } }],
    '/tags': [{ type: 'tags', id: '2', attributes: { id: 2, title: 'News', alias: 'news', note: '', published: 1, access: 1, path: 'news', parent_id: 1, level: 1, language: '*', description: '', hits: 0, created_time: '2026-11-01 09:00:00', modified_time: '2026-11-01 09:00:00', created_user_id: 42 } }],
    '/contacts': [{ type: 'contacts', id: '1', attributes: { id: 1, name: 'Front desk', alias: 'front-desk', con_position: 'Reception', email_to: 'desk@example.com', telephone: '+389 2 000 000', suburb: 'Skopje', state: '', country: 'North Macedonia', published: 1, featured: 0, access: 1, language: '*', created: '2026-11-01 09:00:00', modified: '2026-11-01 09:00:00', user_id: 0 }, relationships: { category: { data: { type: 'categories', id: '4' } } } }],
    '/users': [{ type: 'users', id: '42', attributes: { id: 42, name: 'Super User', username: 'admin', email: 'admin@example.com', block: 0, sendEmail: 1, registerDate: '2026-11-01 09:00:00', lastvisitDate: '2026-12-20 09:00:00', lastResetTime: null, resetCount: 0, group_count: 1, group_names: 'Super Users' } }],
  };
  const handler = (req) => {
    if (req.headers['x-joomla-token'] !== TOKEN) return { status: 401, json: { errors: [{ title: 'Forbidden', code: 403 }] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const list = data[req.path.replace('/api/index.php/v1', '')];
    if (!req.path.startsWith('/api/index.php/v1/') || !list) return { status: 404, json: { errors: [{ title: 'Resource not found', code: 404 }] } };
    const limit = Math.min(Number(req.query.get('page[limit]') || 20), 2);
    const offset = Number(req.query.get('page[offset]') || 0);
    const at = (o) => { const u = new URL(`${ORIGIN}${req.path}`); u.searchParams.set('page[offset]', String(o)); u.searchParams.set('page[limit]', String(limit)); return u.toString(); };
    const links = { self: at(offset) };
    if (offset + limit < list.length) links.next = at(offset + limit);
    return { headers: { 'content-type': 'application/vnd.api+json' }, json: { links, data: list.slice(offset, offset + limit), meta: { 'total-pages': Math.ceil(list.length / limit) } } };
  };
  const advance = () => { data['/content/articles'].push(article(4, 'Winter sale')); data['/content/articles'][1].attributes.title = 'Opening hours (new)'; };
  return { handler, token: TOKEN, advance };
};

module.exports = { createJoomlaApi, ORIGIN };
