'use strict';
// Recorded LinkAce API (v2) for the tests, written by hand in the shape of
// LinkAce's API documentation (api-docs.linkace.org); NOT captured from a real
// server. Every link, list and tag in it is made up.
//
// Bearer token. Lists are Laravel pages: data, next_page_url, total.

const ORIGIN = 'https://links.example.com';
const TOKEN = 'la-recorded';

const createLinkaceApi = () => {
  let calls = 0;
  const t = '2026-12-20T10:00:00.000000Z';
  const tag = (id, name) => ({ id, user_id: 1, name, visibility: 1, created_at: t, updated_at: t, deleted_at: null });
  const list = (id, name) => ({ id, user_id: 1, name, description: `${name} links`, visibility: 2, created_at: t, updated_at: t, deleted_at: null });
  const link = (id) => ({ id, user_id: 1, url: `https://site${id}.example.org/`, title: `Site ${id}`, description: null, icon: 'link', visibility: id === 2 ? 3 : 1, status: 1, check_disabled: false, thumbnail: null, created_at: t, updated_at: id === 3 ? '2026-12-22T08:00:00.000000Z' : t, deleted_at: null, tags: [tag(1, 'reading')], lists: id === 1 ? [list(1, 'Work')] : [] });
  const links = [link(1), link(2)];
  const lists = [list(1, 'Work'), list(2, 'Later')];
  const tags = [tag(1, 'reading'), tag(2, 'tools'), tag(3, 'news')];
  const notes = { 1: [{ id: 7, user_id: 1, link_id: 1, note: 'Read section 2', visibility: 1, created_at: t, updated_at: t }] };
  const page = (req, all, path) => {
    const per = Number(req.query.get('per_page') || 15);
    const p = Number(req.query.get('page') || 1);
    const data = all.slice((p - 1) * per, p * per);
    const more = p * per < all.length;
    return { json: { current_page: p, data, first_page_url: `${ORIGIN}${path}?page=1`, from: data.length ? (p - 1) * per + 1 : null, next_page_url: more ? `${ORIGIN}${path}?per_page=${per}&page=${p + 1}` : null, path: `${ORIGIN}${path}`, per_page: per, prev_page_url: null, to: (p - 1) * per + data.length, total: all.length } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/v2/links') return page(req, links, req.path);
    if (req.path === '/api/v2/lists') return page(req, lists, req.path);
    if (req.path === '/api/v2/tags') return page(req, tags, req.path);
    const m = req.path.match(/^\/api\/v2\/links\/(\d+)\/notes$/);
    if (m) return page(req, notes[m[1]] || [], req.path);
    return { status: 404, json: { message: 'Not Found' } };
  };
  const advance = () => { links.push(link(3)); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createLinkaceApi, ORIGIN };
