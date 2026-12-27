'use strict';
// Recorded Mastodon REST API for the tests, written by hand in the shape of
// Mastodon's API documentation (docs.joinmastodon.org/methods); NOT captured
// from a real server. Every name and address in it is made up.
//
// Bearer token. Lists are plain arrays, newest first, paged by max_id with a
// Link header (rel="next"). Errors carry { error }; one 429.

const ORIGIN = 'https://mastodon.example';
const TOKEN = 'md_recorded';
const HOUR = 3600 * 1000;

const createMastodonApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const account = (id, name) => ({ id: String(id), username: name, acct: id === 1 ? name : `${name}@other.example`, display_name: name, locked: false, bot: false, discoverable: true, group: false, created_at: iso(T0), note: '', url: `${ORIGIN}/@${name}`, avatar: '', header: '', followers_count: 90, following_count: 30, statuses_count: 55, last_status_at: '2026-12-20', emojis: [], fields: [] });
  const me = account(1, 'ana');
  const status = (id, k, by = me) => ({ id: String(1000 + id), created_at: iso(T0 + k * HOUR), in_reply_to_id: null, in_reply_to_account_id: null, sensitive: false, spoiler_text: '', visibility: 'public', language: 'en', uri: `${ORIGIN}/users/${by.username}/statuses/${1000 + id}`, url: `${ORIGIN}/@${by.username}/${1000 + id}`, replies_count: 0, reblogs_count: id % 3, favourites_count: id % 5, edited_at: null, content: `<p>Post ${id}</p>`, reblog: null, application: { name: 'Web' }, account: by, media_attachments: [], mentions: [], tags: [{ name: 'test' }], emojis: [], poll: null });
  const people = Array.from({ length: 90 }, (_, k) => account(k + 10, `user${k}`));
  const statuses = Array.from({ length: 55 }, (_, k) => status(k + 1, k + 1));
  const favourites = Array.from({ length: 12 }, (_, k) => status(k + 200, k, people[k]));
  const bookmarks = favourites.slice(0, 5);
  const notifications = Array.from({ length: 20 }, (_, k) => ({ id: String(5000 + k), type: k % 2 ? 'favourite' : 'follow', group_key: `ungrouped-${5000 + k}`, created_at: iso(T0 + k * HOUR), account: people[k], status: k % 2 ? statuses[k] : null }));
  const lists = [{ id: '7', title: 'Friends', replies_policy: 'list', exclusive: false }];
  const page = (all, req) => {
    const rows = [...all].sort((a, b) => Number(b.id) - Number(a.id));
    const max = req.query.get('max_id');
    const from = max ? rows.filter((r) => Number(r.id) < Number(max)) : rows;
    const lim = Number(req.query.get('limit') || 20);
    const out = from.slice(0, lim);
    const headers = {};
    if (from.length > lim) {
      const q = new URLSearchParams(req.query); q.set('max_id', out[out.length - 1].id);
      headers.link = `<${ORIGIN}${req.path}?${q}>; rel="next", <${ORIGIN}${req.path}?min_id=${out[0].id}>; rel="prev"`;
    }
    return { headers, json: out };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'The access token is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    if (req.path === '/api/v1/accounts/verify_credentials') return { json: me };
    if (req.path === '/api/v1/accounts/1/statuses') return page(statuses, req);
    if (req.path === '/api/v1/accounts/1/followers') return page(people, req);
    if (req.path === '/api/v1/accounts/1/following') return page(people.slice(0, 30), req);
    if (req.path === '/api/v1/favourites') return page(favourites, req);
    if (req.path === '/api/v1/bookmarks') return page(bookmarks, req);
    if (req.path === '/api/v1/notifications') return page(notifications, req);
    if (req.path === '/api/v1/lists') return { json: lists };
    return { status: 404, json: { error: 'Record not found' } };
  };
  const advance = () => {
    statuses.push(status(56, 0));
    statuses[0] = { ...statuses[0], favourites_count: 9, edited_at: iso(Date.now()) };
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createMastodonApi, ORIGIN };
