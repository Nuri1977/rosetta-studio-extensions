'use strict';
// Recorded Bannerbear API v2 for the tests, written by hand in the shape of
// Bannerbear's API documentation (developers.bannerbear.com); NOT captured from
// a real account. Every name and address in it is made up.
//
// Bearer project key. Lists are arrays paged by page (from 1) and limit.
// Errors are { message }; one 429.

const ORIGIN = 'https://api.bannerbear.com';
const KEY = 'bb_pr_recorded';
const HOUR = 3600 * 1000;

const createBannerbearApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const cdn = 'https://images.example.com';
  const templates = [{ uid: 'tpl1', name: 'Blog cover', width: 1200, height: 630, preview_url: `${cdn}/tpl1.png`, tags: ['blog'], available_modifications: [{ name: 'title', text: null }], created_at: iso(T0), updated_at: iso(T0 + HOUR) }, { uid: 'tpl2', name: 'Story', width: 1080, height: 1920, preview_url: `${cdn}/tpl2.png`, tags: [], available_modifications: [], created_at: iso(T0), updated_at: iso(T0) }];
  const image = (k) => ({ uid: `img${k}`, status: k % 10 ? 'completed' : 'pending', self: `https://api.bannerbear.com/v2/images/img${k}`, template: 'tpl1', image_url: k % 10 ? `${cdn}/img${k}.png` : null, image_url_png: k % 10 ? `${cdn}/img${k}.png` : null, image_url_jpg: k % 10 ? `${cdn}/img${k}.jpg` : null, pdf_url: null, render_pdf: false, webhook_url: null, metadata: k === 1 ? 'post-42' : null, modifications: [{ name: 'title', text: `Post ${k}` }], created_at: iso(T0 + k * 60000) });
  const images = Array.from({ length: 120 }, (_, k) => image(120 - k));
  const videos = [{ uid: 'vid1', status: 'completed', video_template: 'vt1', input_media_url: `${cdn}/in.mp4`, video_url: `${cdn}/vid1.mp4`, length_in_seconds: 12.5, percent_rendered: 100, metadata: null, created_at: iso(T0) }];
  const gifs = [{ uid: 'gif1', status: 'completed', template: 'tpl2', image_url: `${cdn}/gif1.gif`, fps: 1, loop: true, frames: [['title', 'A'], ['title', 'B']], metadata: null, created_at: iso(T0) }];
  const collections = [];
  const page = (all, req) => { const p = Number(req.query.get('page') || 1); const limit = Number(req.query.get('limit') || 25); return { json: all.slice((p - 1) * limit, p * limit) }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    if (req.path === '/v2/auth') return { json: { message: 'Authorized', project: 'Marketing' } };
    const list = { '/v2/templates': templates, '/v2/images': images, '/v2/videos': videos, '/v2/animated_gifs': gifs, '/v2/collections': collections }[req.path];
    if (list) return page(list, req);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, token: KEY, advance: () => collections.push({ uid: 'col1', status: 'completed', template_set: 'ts1', image_urls: { tpl1: `${cdn}/c1.png` }, metadata: null, created_at: new Date().toISOString() }) };
};

module.exports = { createBannerbearApi, ORIGIN };
