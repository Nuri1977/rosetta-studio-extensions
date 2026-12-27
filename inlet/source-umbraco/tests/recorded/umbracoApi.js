'use strict';
// Recorded Umbraco Content Delivery API (v2) for the tests, written by hand in
// the shape of Umbraco's documentation (docs.umbraco.com, Content Delivery
// API); NOT captured from a real site. Every name in it is made up.
//
// Api-Key header on <site>/umbraco/delivery/api/v2. /content and /media take
// fetch, sort, skip and take, and answer { total, items }. Errors are problem
// details { title, status, detail }; one 429 on the way.

const ORIGIN = 'https://www.example.com';
const KEY = 'umbraco_recorded_key';
const iso = (t) => new Date(t).toISOString().replace('Z', '');

const createUmbracoApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const content = [];
  const add = (k) => content.push({ id: `00000000-0000-0000-0000-${String(k + 1).padStart(12, '0')}`, name: `Page ${k}`, contentType: k % 5 ? 'blogPost' : 'landingPage', createDate: iso(T0 + k * 60000), updateDate: iso(T0 + k * 60000), route: { path: `/blog/page-${k}/`, startItem: { id: 'ca4249ed-2b23-4337-b522-63cabe5587d1', path: 'home' } }, properties: { title: `Page ${k}`, tags: k % 2 ? ['news'] : [] }, cultures: {} });
  for (let k = 0; k < 230; k += 1) add(k);
  const media = [{ id: 'm-1', name: 'Logo', path: '/images/logo/', mediaType: 'Image', url: '/media/abc/logo.png', extension: 'png', width: 400, height: 120, bytes: 12000, focalPoint: null, crops: [], createDate: iso(T0), updateDate: iso(T0), properties: { altText: 'Acme logo' } }];
  const page = (rows, q) => { const skip = Number(q.get('skip') || 0); const take = Number(q.get('take') || 10); return { json: { total: rows.length, items: rows.slice(skip, skip + take) } }; };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { type: 'https://tools.ietf.org/html/rfc9110#section-15.5.2', title: 'Unauthorized', status: 401, detail: 'A valid API key is required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests', status: 429 } };
    if (req.path === '/umbraco/delivery/api/v2/content') return page(content, req.query);
    if (req.path === '/umbraco/delivery/api/v2/media') return req.query.get('fetch') === 'children:/images/' ? page(media, req.query) : { status: 400, json: { title: 'Bad Request', status: 400, detail: 'Unknown fetch' } };
    return { status: 404, json: { title: 'Not Found', status: 404 } };
  };
  return { key: KEY, handler, advance: () => { add(230); content[0].name = 'Home renamed'; } };
};

module.exports = { createUmbracoApi, ORIGIN };
