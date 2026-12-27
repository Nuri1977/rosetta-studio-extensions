'use strict';
// Recorded imgix Management API for the tests, written by hand in the shape
// of imgix's documentation (docs.imgix.com/apis/management); NOT captured from
// a real account. Every name in it is made up.
//
// Bearer API key on api.imgix.com/api/v1, JSON:API. /sources takes
// page[number] (from 0) and page[size] and answers { data, meta: { pagination
// } }; /sources/{id}/assets takes page[limit] and page[cursor] and answers
// { data, meta: { cursor: { current, next, hasMore, totalRecords } } }.
// Errors answer { errors: [{ status, title, detail }] }.

const ORIGIN = 'https://api.imgix.com';
const KEY = 'ak_imgix_recorded';
const T0 = 1767225600; // 2026-01-01

const createImgixApi = () => {
  let calls = 0;
  const sources = [{ id: 's-web', type: 'sources', attributes: { name: 'web', enabled: true, date_deployed: T0 + 3600, deployment_status: 'deployed', deployment: { type: 's3', s3_bucket: 'acme-images', imgix_subdomains: ['acme'] } } }, { id: 's-docs', type: 'sources', attributes: { name: 'docs', enabled: false, date_deployed: T0 + 7200, deployment_status: 'disabled', deployment: { type: 'webfolder', imgix_subdomains: ['acme-docs'] } } }];
  const assets = { 's-web': [], 's-docs': [] };
  const add = (src, k) => assets[src].push({ id: `${src}/img/${k}.jpg`, type: 'assets', attributes: { origin_path: `/img/${k}.jpg`, name: null, description: null, content_type: k % 6 ? 'image/jpeg' : 'image/gif', media_kind: k % 6 ? 'IMAGE' : 'ANIMATION', file_size: 20000 + k * 13, media_width: 1200, media_height: 800, face_count: k % 4 === 0 ? 1 : 0, has_frames: k % 6 === 0, tags: { sky: 0.9 }, categories: k % 2 ? ['banners'] : [], custom_fields: { campaign: k % 3 ? null : 'winter' }, colors: { dominant_colors: { vibrant: { hex: '#3366ff' } } }, uploaded_by: null, uploaded_by_api: true, warning_adult: 1, warning_racy: 1, warning_violence: 1, date_created: T0 + k * 60, date_modified: T0 + k * 60, source_id: src } });
  for (let k = 0; k < 1100; k += 1) add('s-web', k);
  for (let k = 0; k < 7; k += 1) add('s-docs', k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ status: '401', title: 'Unauthorized', detail: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: '429', title: 'Too Many Requests', detail: 'Rate limit exceeded' }] } };
    if (req.path === '/api/v1/sources') {
      const size = Number(req.query.get('page[size]') || 10);
      const num = Number(req.query.get('page[number]') || 0);
      const total = Math.ceil(sources.length / size);
      return { json: { data: sources.slice(num * size, (num + 1) * size), jsonapi: { version: '1.0' }, meta: { pagination: { currentPage: num, pageSize: size, totalPages: total, totalRecords: sources.length, hasNextPage: num + 1 < total, nextPage: num + 1 < total ? num + 1 : null, hasPreviousPage: num > 0, previousPage: num > 0 ? num - 1 : null } } } };
    }
    const m = req.path.match(/^\/api\/v1\/sources\/([^/]+)\/assets$/);
    if (!m || !assets[m[1]]) return { status: 404, json: { errors: [{ status: '404', title: 'Not Found', detail: 'Not found' }] } };
    const all = assets[m[1]];
    const limit = Math.min(Number(req.query.get('page[limit]') || 20), 1000);
    const from = Number(req.query.get('page[cursor]') || 0);
    const next = from + limit < all.length ? from + limit : null;
    return { json: { data: all.slice(from, from + limit), jsonapi: { version: '1.0' }, meta: { cursor: { current: String(from), next: next === null ? null : String(next), hasMore: next !== null, totalRecords: String(all.length) } } } };
  };
  return { key: KEY, handler, advance: () => { add('s-docs', 7); assets['s-web'][10].attributes.categories = ['hero']; } };
};

module.exports = { createImgixApi, ORIGIN };
