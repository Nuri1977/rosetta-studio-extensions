'use strict';
// Recorded Cloudinary Admin API for the tests, written by hand in the shape
// of Cloudinary's Admin API reference (cloudinary.com/documentation); NOT
// captured from a real cloud. Every name in it is made up.
//
// Basic auth with key and secret. Lists answer { resources | folders,
// next_cursor } and take max_results (500 at most) and next_cursor. Errors
// are { error: { message } }; one rate limit answer (429).

const ORIGIN = 'https://api.cloudinary.com';
const AUTH = `Basic ${Buffer.from('123456789012345:cl_recorded_secret').toString('base64')}`;
const P = '/v1_1/demo-cloud';
const HOUR = 3600 * 1000;

const createCloudinaryApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d{3}/, '');
  const asset = (kind, k, extra = {}) => ({ asset_id: `${kind}${String(k).padStart(28, '0')}`, public_id: `site/${kind}_${k}`, resource_type: kind, type: 'upload', format: kind === 'image' ? 'jpg' : kind === 'video' ? 'mp4' : undefined, version: 1700000000 + k, asset_folder: 'site', folder: 'site', display_name: `${kind}_${k}`, bytes: 1000 + k, width: kind === 'raw' ? undefined : 800, height: kind === 'raw' ? undefined : 600, access_mode: 'public', secure_url: `https://res.cloudinary.com/demo-cloud/${kind}/upload/v1/site/${kind}_${k}`, tags: k % 4 ? [] : ['hero'], created_at: iso(T0 + k * HOUR), ...extra });
  const images = Array.from({ length: 1100 }, (_, k) => asset('image', k));
  const videos = [asset('video', 0, { duration: 12.5 }), asset('video', 1, { duration: 3 })];
  const raw = [asset('raw', 0)];
  const folders = [{ name: 'site', path: 'site', external_id: 'f1' }, { name: 'blog', path: 'blog', external_id: 'f2' }];
  const usage = { plan: 'Free', last_updated: new Date().toISOString().slice(0, 10), credits: { usage: 1.5, limit: 25, used_percent: 6 }, storage: { usage: 1200000, credits_usage: 0.1 }, bandwidth: { usage: 5000000, credits_usage: 0.5 }, transformations: { usage: 900, credits_usage: 0.9 }, requests: 4000, resources: 1103, derived_resources: 300 };
  const list = (key, rows, q) => {
    const size = Math.min(Number(q.get('max_results') || 10), 500);
    const from = q.get('next_cursor') ? Number(q.get('next_cursor').slice(1)) : 0;
    const more = from + size < rows.length;
    return { json: { [key]: rows.slice(from, from + size), ...(more ? { next_cursor: `n${from + size}` } : {}) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: { message: 'Invalid api_key 123' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Rate Limit Exceeded' } } };
    if (!req.path.startsWith(P)) return { status: 404, json: { error: { message: 'Unknown cloud' } } };
    const p = req.path.slice(P.length);
    if (p === '/usage') return { json: usage };
    if (p === '/folders') return list('folders', folders, req.query);
    const routes = { '/resources/image': images, '/resources/video': videos, '/resources/raw': raw };
    if (routes[p]) return list('resources', routes[p], req.query);
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  return { handler, advance: () => images.push(asset('image', 1100)) };
};

module.exports = { createCloudinaryApi, ORIGIN };
