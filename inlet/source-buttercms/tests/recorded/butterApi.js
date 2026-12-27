'use strict';
// Recorded ButterCMS API v2 for the tests, written by hand in the shape of
// ButterCMS's API documentation (buttercms.com/docs/api); NOT captured from a
// real account. Every name in it is made up.
//
// ?auth_token=<read token>. Paged lists are { meta: { count, next_page,
// previous_page }, data } with page and page_size; small lists are { data }.
// Errors are { detail }.

const ORIGIN = 'https://api.buttercms.com';
const TOKEN = 'abc0123456789def0123456789abcdef01234567';
const HOUR = 3600 * 1000;

const createButterApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const author = { slug: 'amelie', first_name: 'Amelie', last_name: 'Example', email: 'amelie@example.com', title: 'Editor', bio: '', profile_image: '' };
  const data = {
    posts: Array.from({ length: 104 }, (_, k) => ({ slug: `post-${k}`, title: `Post ${k}`, status: k === 0 ? 'draft' : 'published', summary: 'Short', url: `post-${k}`, seo_title: `Post ${k}`, meta_description: '', featured_image: null, published: k === 0 ? null : iso(T0 + k * HOUR), created: iso(T0 + k * HOUR), updated: iso(T0 + (k + 1) * HOUR), author, categories: [{ name: 'News', slug: 'news' }], tags: [{ name: 'launch', slug: 'launch' }] })),
    authors: [author],
    categories: [{ name: 'News', slug: 'news' }],
    tags: [{ name: 'launch', slug: 'launch' }, { name: 'tips', slug: 'tips' }],
    pages: { '*': [{ slug: 'about', name: 'About', page_type: null, status: 'published', published: iso(T0), updated: iso(T0 + HOUR), fields: { headline: 'About us' } }], landing: [1, 2, 3].map((k) => ({ slug: `lp-${k}`, name: `Landing ${k}`, page_type: 'landing', status: 'published', published: iso(T0), updated: iso(T0), fields: { hero: { title: `Hero ${k}` } } })) },
  };
  const page = (req, all) => {
    const size = Math.min(Number(req.query.get('page_size') || 10), 100);
    const p = Number(req.query.get('page') || 1);
    return { json: { meta: { count: all.length, previous_page: p > 1 ? p - 1 : null, next_page: p * size < all.length ? p + 1 : null }, data: all.slice((p - 1) * size, p * size) } };
  };
  const handler = (req) => {
    if (req.query.get('auth_token') !== TOKEN) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/v2/posts/') return page(req, req.query.get('preview') === '1' ? data.posts : data.posts.filter((p) => p.status === 'published'));
    const m = req.path.match(/^\/v2\/(authors|categories|tags)\/$/);
    if (m) return { json: { data: data[m[1]] } };
    const pm = req.path.match(/^\/v2\/pages\/([\w*-]+)\/$/);
    if (pm && data.pages[pm[1]]) return page(req, data.pages[pm[1]]);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    data.posts[1] = { ...data.posts[1], title: 'Post renamed' };
    data.tags.push({ name: 'howto', slug: 'howto' });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createButterApi, ORIGIN };
