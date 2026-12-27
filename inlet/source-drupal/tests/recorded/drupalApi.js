'use strict';
// Recorded Drupal JSON:API for the tests, written by hand in the shape of the
// core JSON:API module's documentation (drupal.org/docs/core-modules-and-themes
// /core-modules/jsonapi-module); NOT captured from a real site. Every record in
// it is made up.
//
// HTTP Basic sign-in. Collections answer { data, links: { next: { href } } },
// 50 records a page by default (page[limit], page[offset]); a filter on
// changed with the >= operator takes a Unix time.

const ORIGIN = 'https://drupal.example.com';
const USER = 'reader';
const PASS = 'drupalRecordedPass01';

const createDrupalApi = () => {
  let calls = 0;
  const node = (n, type, title, changed) => ({ type: `node--${type}`, id: `0000000${n}-aaaa-4bbb-8ccc-00000000000${n}`, attributes: { drupal_internal__nid: n, langcode: 'en', status: true, title, created: '2026-12-01T09:00:00+00:00', changed, promote: type === 'article', sticky: false, path: { alias: `/${type}/${n}`, pid: n, langcode: 'en' }, body: { value: `<p>${title}</p>`, format: 'basic_html', summary: '' }, field_subtitle: `${title} subtitle` }, relationships: { uid: { data: { type: 'user--user', id: 'u-1' } } }, links: { self: { href: `${ORIGIN}/jsonapi/node/${type}/${n}` } } });
  const nodes = { article: [node(1, 'article', 'Welcome', '2026-12-20T10:00:00+00:00'), node(2, 'article', 'Second post', '2026-12-20T11:00:00+00:00'), node(3, 'article', 'Third post', '2026-12-20T12:00:00+00:00')], page: [node(4, 'page', 'About us', '2026-12-19T08:00:00+00:00')] };
  const terms = { tags: [{ type: 'taxonomy_term--tags', id: 't-1', attributes: { drupal_internal__tid: 1, langcode: 'en', status: true, name: 'News', description: null, weight: 0, changed: '2026-12-01T09:00:00+00:00', path: { alias: null } }, relationships: { parent: { data: [] } } }] };
  const users = [{ type: 'user--user', id: 'u-0', attributes: { display_name: 'Anonymous' }, relationships: {} }, { type: 'user--user', id: 'u-1', attributes: { drupal_internal__uid: 1, langcode: 'en', name: 'admin', display_name: 'admin', mail: 'admin@example.com', timezone: 'Europe/Skopje', status: true, created: '2026-11-01T09:00:00+00:00', changed: '2026-12-01T09:00:00+00:00' }, relationships: { roles: { data: [{ type: 'user_role--user_role', id: 'r-1' }] } } }];
  const files = [{ type: 'file--file', id: 'f-1', attributes: { drupal_internal__fid: 1, langcode: 'en', filename: 'logo.png', uri: { value: 'public://logo.png', url: '/sites/default/files/logo.png' }, filemime: 'image/png', filesize: 2048, status: true, created: '2026-12-01T09:00:00+00:00', changed: '2026-12-01T09:00:00+00:00' }, relationships: {} }];
  const page = (req, list) => {
    const limit = Math.min(Number(req.query.get('page[limit]') || 50), 2);
    const offset = Number(req.query.get('page[offset]') || 0);
    const links = {};
    if (offset + limit < list.length) {
      const next = new URL(`${ORIGIN}${req.path}`);
      for (const [k, v] of req.query) next.searchParams.set(k, v);
      next.searchParams.set('page[offset]', String(offset + limit));
      links.next = { href: next.toString() };
    }
    return { headers: { 'content-type': 'application/vnd.api+json' }, json: { jsonapi: { version: '1.0' }, data: list.slice(offset, offset + limit), links } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 403, json: { errors: [{ title: 'Forbidden', status: '403', detail: 'Unrecognized username or password.' }] } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    let m = req.path.match(/^\/jsonapi\/node\/(\w+)$/);
    if (m) {
      let list = nodes[m[1]];
      if (!list) return { status: 404, json: { errors: [{ title: 'Not Found', detail: 'The resource type does not exist.' }] } };
      const value = req.query.get('filter[since][condition][value]');
      if (value) {
        if (req.query.get('filter[since][condition][path]') !== 'changed' || req.query.get('filter[since][condition][operator]') !== '>=') return { status: 400, json: { errors: [{ detail: 'bad filter' }] } };
        list = list.filter((n) => Date.parse(n.attributes.changed) / 1000 >= Number(value));
      }
      return page(req, [...list].sort((a, b) => a.attributes.changed.localeCompare(b.attributes.changed)));
    }
    m = req.path.match(/^\/jsonapi\/taxonomy_term\/(\w+)$/);
    if (m) return terms[m[1]] ? page(req, terms[m[1]]) : { status: 404, json: { errors: [{ detail: 'The resource type does not exist.' }] } };
    if (req.path === '/jsonapi/user/user') return page(req, users);
    if (req.path === '/jsonapi/file/file') return page(req, files);
    return { status: 404, json: { errors: [{ detail: 'Not found' }] } };
  };
  const advance = () => {
    nodes.article[2].attributes.changed = '2026-12-21T09:00:00+00:00';
    nodes.article[2].attributes.title = 'Third post, edited';
    nodes.article.push(node(5, 'article', 'Fourth post', '2026-12-21T10:00:00+00:00'));
  };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createDrupalApi, ORIGIN };
