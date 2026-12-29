'use strict';
// Recorded Bluesky AppView API (public.api.bsky.app) for the tests, written by
// hand in the shape of its documentation (docs.bsky.app); NOT captured from
// the real API. Every value in it is made up.
//
// Public reads need no sign-in. getProfiles takes actors more than once and
// leaves out unknown ones; getProfile, getAuthorFeed and getFollowers answer
// an unknown actor with HTTP 400 { error, message }. Feeds come newest first
// and page with limit and cursor; the last page has no cursor.

const ORIGIN = 'https://public.api.bsky.app';
const DIDS = { 'alice.test': 'did:plc:alice000000000000000000', 'bob.test': 'did:plc:bob00000000000000000000' };

const createBlueskyApi = () => {
  let posts = 3;
  let calls = 0;
  const gone = () => ({ status: 400, json: { error: 'InvalidRequest', message: 'Profile not found' } });
  const profile = (h) => ({ did: DIDS[h], handle: h, displayName: h.split('.')[0].toUpperCase(), description: 'A made-up account', avatar: `https://cdn.example.com/${h}.jpg`, followersCount: 3, followsCount: 2, postsCount: posts, createdAt: '2023-04-01T10:00:00.000Z', indexedAt: '2024-01-01T00:00:00.000Z', labels: [] });
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { error: 'RateLimitExceeded', message: 'Rate Limit Exceeded' } };
    if (req.path === '/xrpc/app.bsky.actor.getProfile') return DIDS[q.get('actor')] ? { json: profile(q.get('actor')) } : gone();
    if (req.path === '/xrpc/app.bsky.actor.getProfiles') return { json: { profiles: q.getAll('actors').filter((a) => DIDS[a]).map(profile) } };
    const actor = q.get('actor');
    if (!DIDS[actor]) return gone();
    const limit = Number(q.get('limit') || 50); const from = Number(q.get('cursor') || 0);
    if (req.path === '/xrpc/app.bsky.feed.getAuthorFeed') {
      const all = Array.from({ length: posts }, (_, k) => {
        const at = new Date(Date.UTC(2026, 11, 20 + k, 12)).toISOString();
        const repost = k === 1;
        const author = repost ? 'did:plc:someone0000000000000000' : DIDS[actor];
        return { post: { uri: `at://${author}/app.bsky.feed.post/3k${actor[0]}${k}`, cid: `bafy${k}`, author: { did: author, handle: repost ? 'someone.test' : actor }, record: { $type: 'app.bsky.feed.post', text: `Post ${k}`, createdAt: repost ? '2026-11-01T08:00:00.000Z' : at, langs: ['en'], ...(k === 2 ? { reply: { parent: { uri: 'at://x/p/1', cid: 'c' }, root: { uri: 'at://x/p/0', cid: 'c' } } } : {}) }, ...(k === 0 ? { embed: { $type: 'app.bsky.embed.images#view', images: [] } } : {}), replyCount: k, repostCount: 1, likeCount: 10 + k, quoteCount: 0, indexedAt: repost ? '2026-11-01T08:00:01.000Z' : at, labels: [] }, ...(repost ? { reason: { $type: 'app.bsky.feed.defs#reasonRepost', by: { did: DIDS[actor], handle: actor }, indexedAt: at } } : {}) };
      }).reverse();
      const pageItems = all.slice(from, from + 2);
      return { json: { feed: pageItems, ...(from + 2 < all.length ? { cursor: String(from + 2) } : {}) } };
    }
    if (req.path === '/xrpc/app.bsky.graph.getFollowers') {
      const all = ['carol', 'dave', 'erin'].map((n) => ({ did: `did:plc:${n}`, handle: `${n}.test`, displayName: n, createdAt: '2024-02-02T00:00:00.000Z', indexedAt: '2024-02-02T00:00:01.000Z' }));
      const items = all.slice(from, from + Math.min(limit, 2));
      return { json: { subject: profile(actor), followers: items, ...(from + items.length < all.length ? { cursor: String(from + items.length) } : {}) } };
    }
    return { status: 404, json: { error: 'MethodNotImplemented', message: 'Method Not Implemented' } };
  };
  return { handler, advance: () => { posts = 5; } };
};

module.exports = { createBlueskyApi, ORIGIN };
