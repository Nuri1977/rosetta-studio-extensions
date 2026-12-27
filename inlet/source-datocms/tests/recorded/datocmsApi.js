'use strict';
// Recorded DatoCMS Content Management API for the tests, written by hand in
// the shape of DatoCMS's CMA reference (www.datocms.com/docs/content-management-api);
// NOT captured from a real project. Every name in it is made up.
//
// Bearer token and X-Api-Version: 3 on https://site-api.datocms.com, JSON:API
// answers { data: [{ id, type, attributes, relationships, meta }], meta }.
// Items and uploads take page[offset] and page[limit] (at most 500). Errors
// are { data: [{ type: 'api_error', attributes: { code, details } }] }; one
// 429 on the way.

const ORIGIN = 'https://site-api.datocms.com';
const TOKEN = 'datotoken1';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '.000+00:00');
const err = (status, code) => ({ status, json: { data: [{ id: 'e1', type: 'api_error', attributes: { code, details: {} } }] } });

const createDatocmsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const models = [['m1', 'Article', 'article'], ['m2', 'Author', 'author']].map(([id, name, key]) => ({ id, type: 'item_type', attributes: { name, api_key: key, singleton: false, sortable: false, tree: false, modular_block: false, draft_mode_active: true, all_locales_required: true }, relationships: { fields: { data: [] } } }));
  const fields = { m1: [{ id: 'f1', type: 'field', attributes: { label: 'Title', api_key: 'title', field_type: 'string', localized: false, position: 1, hint: null, validators: { required: {} } } }, { id: 'f2', type: 'field', attributes: { label: 'Body', api_key: 'body', field_type: 'text', localized: false, position: 2, hint: null, validators: {} } }], m2: [{ id: 'f3', type: 'field', attributes: { label: 'Name', api_key: 'name', field_type: 'string', localized: false, position: 1, hint: null, validators: {} } }] };
  const items = [];
  const addItem = (t) => items.push({ id: `it${items.length + 1}`, type: 'item', attributes: { title: `Post ${items.length + 1}`, body: 'Hello' }, relationships: { item_type: { data: { id: 'm1', type: 'item_type' } }, creator: { data: { id: 'u1', type: 'user' } } }, meta: { created_at: iso(t), updated_at: iso(t), published_at: iso(t), first_published_at: iso(t), publication_scheduled_at: null, status: 'published', is_valid: true, current_version: `v${items.length + 1}` } });
  for (let k = 0; k < 510; k += 1) addItem(T0 + k * 60000);
  const uploads = [{ id: 'up1', type: 'upload', attributes: { filename: 'cat.jpg', basename: 'cat', url: 'https://www.datocms-assets.com/1/cat.jpg', path: '/1/cat.jpg', format: 'jpg', mime_type: 'image/jpeg', size: 20480, width: 800, height: 600, is_image: true, author: null, copyright: null, notes: null, tags: ['pets'], default_field_metadata: { en: { alt: 'A cat' } }, created_at: iso(T0), updated_at: iso(T0) } }];
  const users = [{ id: 'u1', type: 'user', attributes: { email: 'pat@example.com', first_name: 'Pat', last_name: 'Doe', is_active: true }, relationships: { role: { data: { id: 'r1', type: 'role' } } } }];
  const environments = [{ id: 'main', type: 'environment', meta: { primary: true, status: 'ready', created_at: iso(T0), last_data_change_at: iso(T0) } }];
  const paged = (req, l) => {
    const limit = Math.min(Number(req.query.get('page[limit]') || 30), 500);
    const offset = Number(req.query.get('page[offset]') || 0);
    return { json: { data: l.slice(offset, offset + limit), meta: { total_count: l.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return err(401, 'INVALID_AUTHORIZATION_HEADER');
    if (req.headers['x-api-version'] !== '3') return err(422, 'INVALID_API_VERSION');
    calls += 1;
    if (calls === 3) return { ...err(429, 'RATE_LIMIT_EXCEEDED'), headers: { 'retry-after': '1' } };
    if (req.path === '/site') return { json: { data: { id: 's1', type: 'site', attributes: { name: 'Acme blog' } } } };
    if (req.path === '/item-types') return { json: { data: models } };
    const f = /^\/item-types\/([^/]+)\/fields$/.exec(req.path);
    if (f) return { json: { data: fields[f[1]] || [] } };
    if (req.path === '/items') return paged(req, items);
    if (req.path === '/uploads') return paged(req, uploads);
    if (req.path === '/users') return { json: { data: users } };
    if (req.path === '/environments') return { json: { data: environments } };
    return err(404, 'NOT_FOUND');
  };
  return { token: TOKEN, handler, advance: () => addItem(Date.now() - 1000) };
};

module.exports = { createDatocmsApi, ORIGIN };
