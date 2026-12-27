'use strict';
// Recorded Cosmic API v3 for the tests, written by hand in the shape of
// Cosmic's API documentation (www.cosmicjs.com/docs/api); NOT captured from a
// real bucket. Every name in it is made up.
//
// ?read_key=<key>. Objects take a JSON query, limit and skip, and answer
// { objects, total, limit, skip }; media answers { media, total }; object
// types { object_types }. Errors are { status, message }.

const ORIGIN = 'https://api.cosmicjs.com';
const KEY = 'ExampleReadKey0000000000000000000000000000000000';
const HOUR = 3600 * 1000;

const createCosmicApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const types = [{ slug: 'posts', title: 'Posts', singular: 'Post', emoji: '📝', singleton: false, localization: false, created_at: iso(T0), modified_at: iso(T0), metafields: [{ key: 'body', type: 'html-textarea' }] }, { slug: 'authors', title: 'Authors', singular: 'Author', emoji: '👤', singleton: false, localization: false, created_at: iso(T0), modified_at: iso(T0), metafields: [] }];
  const obj = (type, k, extra) => ({ id: `${type}${String(k).padStart(20, '0')}`, slug: `${type}-${k}`, title: `${type} ${k}`, type, status: k === 0 ? 'draft' : 'published', locale: null, created_at: iso(T0 + k * HOUR), modified_at: iso(T0 + (k + 1) * HOUR), published_at: k === 0 ? null : iso(T0 + k * HOUR), metadata: extra });
  const data = {
    objects: [...Array.from({ length: 1003 }, (_, k) => obj('posts', k, { body: '<p>hi</p>', author: 'authors00000000000000000001' })), ...[1, 2].map((k) => obj('authors', k, { bio: 'x' }))],
    media: [1, 2].map((k) => ({ id: `m${k}`, name: `abc-photo${k}.jpg`, original_name: `photo${k}.jpg`, type: 'image/jpeg', size: 12345, folder: null, url: `https://cdn.cosmicjs.com/abc-photo${k}.jpg`, imgix_url: `https://imgix.cosmicjs.com/abc-photo${k}.jpg`, alt_text: '', created_at: iso(T0) })),
  };
  const handler = (req) => {
    if (req.query.get('read_key') !== KEY) return { status: 401, json: { status: 401, message: 'Unauthorized: read key invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, message: 'Too many requests' } };
    if (!req.path.startsWith('/v3/buckets/acme/')) return { status: 404, json: { status: 404, message: 'Bucket not found' } };
    const sub = req.path.slice('/v3/buckets/acme'.length);
    const limit = Math.min(Number(req.query.get('limit') || 10), 1000);
    const skip = Number(req.query.get('skip') || 0);
    if (sub === '/object-types') return { json: { object_types: types } };
    if (sub === '/media') return { json: { media: data.media.slice(skip, skip + limit), total: data.media.length } };
    if (sub === '/objects') {
      const q = JSON.parse(req.query.get('query') || '{}');
      let all = data.objects.filter((o) => !q.type || o.type === q.type);
      if (req.query.get('status') !== 'any') all = all.filter((o) => o.status === 'published');
      if (!all.length) return { status: 404, json: { status: 404, message: 'No objects found' } };
      return { json: { objects: all.slice(skip, skip + limit), total: all.length, limit, skip } };
    }
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  const advance = () => {
    data.objects[1] = { ...data.objects[1], title: 'post renamed' };
    data.media.push({ ...data.media[0], id: 'm3', name: 'abc-photo3.jpg' });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createCosmicApi, ORIGIN };
