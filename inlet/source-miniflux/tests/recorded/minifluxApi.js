'use strict';
// Recorded Miniflux REST API for the tests, written by hand in the shape of
// Miniflux's API documentation (miniflux.app/docs/api.html); NOT captured from
// a real server. Every name and address in it is made up.
//
// X-Auth-Token header. Feeds and categories are plain lists; entries are
// { total, entries } paged by limit and offset. Errors carry { error_message };
// one 429.

const ORIGIN = 'https://rss.example.com';
const TOKEN = 'mf_recorded';
const HOUR = 3600 * 1000;

const createMinifluxApi = () => {
  let calls = 0;
  const T0 = Math.floor((Date.now() - 30 * 24 * HOUR) / 1000) * 1000;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const categories = [{ id: 1, user_id: 1, title: 'All', hide_globally: false }, { id: 2, user_id: 1, title: 'Tech', hide_globally: false }];
  const feed = (id, cat) => ({ id, user_id: 1, feed_url: `https://blog${id}.example.net/feed.xml`, site_url: `https://blog${id}.example.net/`, title: `Blog ${id}`, checked_at: iso(T0), next_check_at: iso(T0 + HOUR), etag_header: '', last_modified_header: '', parsing_error_message: '', parsing_error_count: 0, scraper_rules: '', rewrite_rules: '', crawler: false, blocklist_rules: '', keeplist_rules: '', user_agent: '', username: '', password: 'never-read', disabled: false, no_media_player: false, ignore_http_cache: false, fetch_via_proxy: false, hide_globally: false, category: categories[cat], icon: { feed_id: id, icon_id: id } });
  const feeds = [feed(1, 0), feed(2, 1), feed(3, 1)];
  const entry = (id, k) => ({ id, user_id: 1, feed_id: feeds[id % 3].id, status: id % 2 ? 'read' : 'unread', hash: `h${id}`, title: `Post ${id}`, url: `https://blog.example.net/${id}`, comments_url: '', published_at: iso(T0 + k * HOUR), created_at: iso(T0 + k * HOUR), changed_at: iso(T0 + k * HOUR), content: `<p>Post ${id}</p>`, author: 'Ana', share_code: '', starred: id % 10 === 0, reading_time: 3, enclosures: null, tags: ['news'], feed: feeds[id % 3] });
  const entries = Array.from({ length: 120 }, (_, k) => entry(k + 1, k + 1));
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== TOKEN) return { status: 401, json: { error_message: 'Access Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error_message: 'Too many requests' } };
    if (req.path === '/v1/me') return { json: { id: 1, username: 'ana', is_admin: false } };
    if (req.path === '/v1/categories') return { json: categories };
    if (req.path === '/v1/feeds') return { json: feeds };
    if (req.path === '/v1/entries') {
      const after = Number(req.query.get('changed_after') || 0);
      const all = entries.filter((e) => Date.parse(e.changed_at) / 1000 > after).sort((a, b) => a.id - b.id);
      const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 100);
      return { json: { total: all.length, entries: all.slice(off, off + lim) } };
    }
    return { status: 404, json: { error_message: 'Not Found' } };
  };
  const advance = () => {
    const now = Math.floor(Date.now() / 1000) * 1000;
    entries[4] = { ...entries[4], status: 'read', starred: true, changed_at: iso(now) };
    entries.push({ ...entry(121, 0), changed_at: iso(now) });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createMinifluxApi, ORIGIN };
