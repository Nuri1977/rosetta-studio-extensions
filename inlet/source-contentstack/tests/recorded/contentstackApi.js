'use strict';
// Recorded Contentstack Content Delivery API for the tests, written by hand in
// the shape of Contentstack's API reference; NOT captured from a real stack.
// Every name in it is made up.
//
// api_key and access_token headers on https://cdn.contentstack.io/v3; lists
// take limit and skip and answer { content_types | entries | assets }.
// Errors are { error_message, error_code }; one 429.

const ORIGIN = 'https://cdn.contentstack.io';
const KEY = 'blt_recorded_stack';
const TOKEN = 'cs_recorded_delivery';

const createContentstackApi = () => {
  let calls = 0;
  const types = [{ uid: 'blog_post', title: 'Blog post', description: 'Posts', created_at: '2026-01-02T10:00:00.000Z', updated_at: '2026-03-01T10:00:00.000Z', schema: [{ uid: 'title', data_type: 'text' }] }, { uid: 'author', title: 'Author', description: '', created_at: '2026-01-02T10:00:00.000Z', updated_at: '2026-01-02T10:00:00.000Z', schema: [{ uid: 'title', data_type: 'text' }, { uid: 'bio', data_type: 'text' }] }];
  const entries = { blog_post: [], author: [{ uid: 'blt_a1', title: 'Mira Stone', locale: 'en-us', _version: 2, bio: 'Writes about tea.', created_at: '2026-01-05T09:00:00.000Z', updated_at: '2026-02-05T09:00:00.000Z', publish_details: { environment: 'blt_env', locale: 'en-us', time: '2026-02-05T09:01:00.000Z' } }] };
  const addPost = (k) => entries.blog_post.push({ uid: `blt_p${k}`, title: `Post ${k}`, locale: 'en-us', _version: 1, tags: k % 2 ? ['tea'] : [], created_at: '2026-02-01T09:00:00.000Z', updated_at: '2026-02-01T09:00:00.000Z', publish_details: { environment: 'blt_env', locale: 'en-us', time: '2026-02-01T09:05:00.000Z' } });
  for (let k = 0; k < 230; k += 1) addPost(k);
  const assets = [{ uid: 'blt_f1', title: 'cover.png', filename: 'cover.png', content_type: 'image/png', file_size: '20480', url: 'https://images.contentstack.io/v3/assets/blt/cover.png', created_at: '2026-01-03T09:00:00.000Z', updated_at: '2026-01-03T09:00:00.000Z' }];
  const page = (req, key, list) => {
    const skip = Number(req.query.get('skip') || 0);
    const limit = Number(req.query.get('limit') || 100);
    return { json: { [key]: list.slice(skip, skip + limit) } };
  };
  const handler = (req) => {
    if (req.headers.api_key !== KEY) return { status: 412, json: { error_message: 'Access denied. Invalid api_key.', error_code: 109 } };
    if (req.headers.access_token !== TOKEN) return { status: 412, json: { error_message: 'Access denied. Invalid delivery token.', error_code: 109 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_message: 'Too many requests.', error_code: 429 } };
    if (req.path === '/v3/content_types') return page(req, 'content_types', types);
    const needEnv = () => req.query.get('environment') !== 'production';
    const m = req.path.match(/^\/v3\/content_types\/([a-z_]+)\/entries$/);
    if (m && entries[m[1]]) return needEnv() ? { status: 422, json: { error_message: 'environment missing', error_code: 141 } } : page(req, 'entries', entries[m[1]]);
    if (req.path === '/v3/assets') return needEnv() ? { status: 422, json: { error_message: 'environment missing', error_code: 141 } } : page(req, 'assets', assets);
    return { status: 404, json: { error_message: 'Not found', error_code: 118 } };
  };
  return { key: KEY, token: TOKEN, handler, advance: () => addPost(230) };
};

module.exports = { createContentstackApi, ORIGIN };
