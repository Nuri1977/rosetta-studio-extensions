'use strict';
// Recorded Strapi REST API for the tests, written by hand in the shape of
// Strapi's REST API documentation (docs.strapi.io); NOT captured from a real
// server. Every name in it is made up. articles answers as Strapi 5 (flat
// fields, documentId), categories as Strapi 4 (fields under attributes).
//
// API token (Authorization: Bearer <token>) on /api/<plural>; lists take
// pagination[page] and pagination[pageSize] and answer { data, meta: {
// pagination: { page, pageSize, pageCount, total } } }. Errors are { data:
// null, error: { status, name, message } }; one 429.

const ORIGIN = 'https://cms.example.com';
const KEY = 'strapi_recorded_token';

const createStrapiApi = () => {
  let calls = 0;
  const lists = { articles: [], categories: [{ id: 1, attributes: { name: 'Tea', slug: 'tea', createdAt: '2025-05-01T10:00:00.000Z', updatedAt: '2025-05-02T10:00:00.000Z', publishedAt: '2025-05-02T10:00:00.000Z' } }] };
  const addArticle = (k) => lists.articles.push({ id: k + 1, documentId: `doc${k}`, title: `Article ${k}`, views: k * 3, createdAt: '2026-02-01T09:00:00.000Z', updatedAt: '2026-02-03T09:00:00.000Z', publishedAt: '2026-02-03T09:00:00.000Z' });
  for (let k = 0; k < 250; k += 1) addArticle(k);
  const err = (status, name, message) => ({ status, json: { data: null, error: { status, name, message, details: {} } } });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return err(401, 'UnauthorizedError', 'Missing or invalid credentials');
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { data: null, error: { status: 429, name: 'RateLimitError', message: 'Too many requests' } } };
    const m = req.path.match(/^\/api\/([a-z-]+)$/);
    if (!m || !lists[m[1]]) return err(404, 'NotFoundError', 'Not Found');
    const list = lists[m[1]];
    const size = Number(req.query.get('pagination[pageSize]') || 25);
    const page = Number(req.query.get('pagination[page]') || 1);
    const pageCount = Math.max(1, Math.ceil(list.length / size));
    return { json: { data: list.slice((page - 1) * size, page * size), meta: { pagination: { page, pageSize: size, pageCount, total: list.length } } } };
  };
  return { key: KEY, handler, advance: () => addArticle(250) };
};

module.exports = { createStrapiApi, ORIGIN };
