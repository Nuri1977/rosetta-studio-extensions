'use strict';
// Recorded Unsplash API for the tests, written by hand in the shape of the
// Unsplash API documentation (unsplash.com/documentation); NOT captured from
// the real API. Every user, photo and topic in it is made up.
//
// The key goes in Authorization: Client-ID <access key> on api.unsplash.com,
// with Accept-Version: v1. Lists answer a bare list, page with page and
// per_page (up to 30) and send a Link header with rel="next" while there is
// more. Errors answer { errors: [text] }.

const ORIGIN = 'https://api.unsplash.com';

const createUnsplashApi = () => {
  let calls = 0;
  let extra = 0;
  const photo = (k) => ({ id: `ph${k}`, slug: `photo-${k}`, created_at: '2026-10-01T12:00:00Z', updated_at: '2026-12-20T08:00:00Z', promoted_at: null, width: 4000, height: 3000, color: '#a0b0c0', blur_hash: 'L', description: k ? null : 'Lake at dawn', alt_description: 'a lake', likes: 10 + k, links: { self: '', html: `https://unsplash.com/photos/photo-${k}`, download: '' }, user: { username: 'ohrid_light' } });
  const handler = (req) => {
    if (req.headers.authorization !== 'Client-ID us-key') return { status: 401, json: { errors: ['OAuth error: The access token is invalid'] } };
    if (req.headers['accept-version'] !== 'v1') return { status: 400, json: { errors: ['missing version'] } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { errors: ['Rate Limit Exceeded'] } };
    const q = req.query; const page = Number(q.get('page') || 1);
    if (req.path === '/users/ohrid_light') return { json: { id: 'u1', updated_at: '2026-12-20T08:00:00Z', username: 'ohrid_light', name: 'Ohrid Light', portfolio_url: 'https://example.com', bio: 'Made up.', location: 'Ohrid', total_likes: 5, total_photos: 31 + extra, total_collections: 1, followers_count: 100, following_count: 2, downloads: 5000, links: {} } };
    if (req.path === '/users/ohrid_light/photos') {
      const all = 31 + extra; const per = Number(q.get('per_page'));
      const n = Math.max(0, Math.min(per, all - (page - 1) * per));
      const more = page * per < all;
      return { headers: more ? { link: `<${ORIGIN}/users/ohrid_light/photos?order_by=latest&page=${page + 1}&per_page=${per}>; rel="next", <${ORIGIN}/users/ohrid_light/photos?page=2>; rel="last"` } : {}, json: Array.from({ length: n }, (_, i) => photo((page - 1) * per + i)) };
    }
    if (req.path === '/users/ohrid_light/collections') return { json: [{ id: 'c1', title: 'Lakes', description: null, published_at: '2026-05-01T00:00:00Z', last_collected_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z', total_photos: 4, private: false, featured: false, links: { html: 'https://unsplash.com/collections/c1/lakes' } }] };
    if (req.path === '/topics') return { json: [{ id: 't1', slug: 'nature', title: 'Nature', description: 'Made up.', published_at: '2020-01-01T00:00:00Z', updated_at: '2026-12-27T00:00:00Z', starts_at: '2020-01-01T00:00:00Z', ends_at: null, featured: true, total_photos: 9000, status: 'open' }] };
    return { status: 404, json: { errors: ['Couldn\'t find User'] } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createUnsplashApi, ORIGIN };
