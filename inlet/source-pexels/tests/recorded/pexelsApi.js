'use strict';
// Recorded Pexels answers for the tests, written by hand in the shape of the
// Pexels API documentation (pexels.com/api/documentation); NOT captured from a
// real account. Every photo, video and person in it is made up.
//
// Lists are { page, per_page, total_results, next_page, <photos|videos|
// collections> }, per_page up to 80, next_page an absolute link while there is
// one. A bad key is a 401 { error }. One 429 on the way.

const ORIGIN = 'https://api.pexels.com';
const KEY = 'recorded0000000000000000000000000000000000000000000000aa';

const createPexelsApi = () => {
  let calls = 0;
  const photo = (id) => ({ id, width: 4000, height: 3000, url: `https://www.pexels.com/photo/sample-${id}/`, photographer: `Photographer ${id % 7}`, photographer_url: 'https://www.pexels.com/@sample', photographer_id: 1000 + (id % 7), avg_color: '#7A8C99', src: { original: `https://images.pexels.com/photos/${id}/sample.jpeg`, large: `https://images.pexels.com/photos/${id}/sample.jpeg?h=650`, medium: `https://images.pexels.com/photos/${id}/sample.jpeg?h=350` }, liked: false, alt: `Sample photo ${id}` });
  const curated = Array.from({ length: 170 }, (_, k) => photo(k + 1));
  const search = Array.from({ length: 95 }, (_, k) => photo(5000 + k));
  const videos = Array.from({ length: 30 }, (_, k) => ({ id: 9000 + k, width: 1920, height: 1080, url: `https://www.pexels.com/video/sample-${k}/`, image: 'https://images.pexels.com/videos/sample.jpeg', duration: 10 + k, user: { id: 300 + k, name: `Filmer ${k}`, url: 'https://www.pexels.com/@filmer' }, video_files: [{ id: 1, quality: 'hd', file_type: 'video/mp4', width: 1920, height: 1080, link: `https://videos.pexels.com/${k}/hd.mp4` }], video_pictures: [] }));
  const collection = (k, own) => ({ id: `${own ? 'mine' : 'feat'}${k}`, title: `Collection ${k}`, description: null, private: own && k === 1, media_count: 12, photos_count: 10, videos_count: 2 });
  const featured = Array.from({ length: 12 }, (_, k) => collection(k + 1, false));
  const mine = [1, 2, 3].map((k) => collection(k, true));
  const page = (rows, field, req) => {
    const per = Math.min(Number(req.query.get('per_page') || 15), 80); const p = Number(req.query.get('page') || 1);
    let next;
    if (p * per < rows.length) { const u = new URL(`${ORIGIN}${req.path}`); req.query.forEach((v, k) => u.searchParams.set(k, v)); u.searchParams.set('page', String(p + 1)); next = u.toString(); }
    return { json: { page: p, per_page: per, total_results: rows.length, [field]: rows.slice((p - 1) * per, p * per), ...(next ? { next_page: next } : {}) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/v1/curated') return page(curated, 'photos', req);
    if (req.path === '/v1/search') return page(req.query.get('query') === 'ocean' ? search : [], 'photos', req);
    if (req.path === '/videos/popular') return page(videos, 'videos', req);
    if (req.path === '/v1/collections/featured') return page(featured, 'collections', req);
    if (req.path === '/v1/collections') return page(mine, 'collections', req);
    return { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => { curated.unshift(photo(777)); };
  return { key: KEY, handler, advance };
};

module.exports = { createPexelsApi, ORIGIN };
