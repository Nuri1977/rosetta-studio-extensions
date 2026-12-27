'use strict';
// Recorded Lemmy API v3 (Lemmy 0.19) for the tests, written by hand in the
// shape of Lemmy's API documentation (join-lemmy.org/api); NOT captured from
// a real instance. Every name and ID in it is made up.
//
// Optional Bearer login token. Lists come newest first with sort=New, at most
// limit=50; posts page with page_cursor and next_page, comments with page.

const ORIGIN = 'https://lemmy.example.com';
const JWT = 'lemmy.jwt.recorded';

const createLemmyApi = () => {
  let calls = 0;
  const t = (k) => new Date(Date.UTC(2026, 9, 1, 8, 0, 0) + k * 60000).toISOString().replace('.000Z', '.123456Z');
  const community = { id: 1, name: 'rust', title: 'Rust', description: 'Made up.', actor_id: `${ORIGIN}/c/rust`, local: true, nsfw: false, removed: false, deleted: false, visibility: 'Public', published: '2026-01-01T00:00:00.000000Z', updated: null };
  const communities = [{ community, subscribed: 'NotSubscribed', blocked: false, counts: { community_id: 1, subscribers: 120, posts: 51, comments: 3, users_active_month: 9 } }];
  const post = (k) => ({ post: { id: k, name: `Post ${k}`, url: null, body: 'Made up.', creator_id: 7, community_id: 1, nsfw: false, locked: k === 3, removed: false, deleted: false, featured_community: false, ap_id: `${ORIGIN}/post/${k}`, published: t(k), updated: null }, creator: { id: 7, name: 'alice' }, community: { id: 1, name: 'rust' }, counts: { post_id: k, score: k, upvotes: k, downvotes: 0, comments: k === 1 ? 2 : 0 } });
  const posts = Array.from({ length: 51 }, (_, k) => post(k + 1));
  const comment = (k) => ({ comment: { id: 100 + k, post_id: 1, creator_id: 8, content: `Comment ${k}`, path: `0.${100 + k}`, removed: false, deleted: false, distinguished: false, ap_id: `${ORIGIN}/comment/${100 + k}`, published: t(60 + k), updated: null }, creator: { id: 8, name: 'bob' }, post: { id: 1 }, community: { id: 1, name: 'rust' }, counts: { comment_id: 100 + k, score: 1, upvotes: 1, downvotes: 0, child_count: 0 } });
  const comments = [comment(1), comment(2)];
  const handler = (req) => {
    if (req.headers.authorization && req.headers.authorization !== `Bearer ${JWT}`) return { status: 401, json: { error: 'not_logged_in' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'rate_limit_error' } };
    if (req.path === '/api/v3/site') return { json: { site_view: { site: { id: 1, name: 'Example Lemmy' } }, version: '0.19.7', my_user: req.headers.authorization ? { local_user_view: { person: { name: 'reader' } } } : undefined } };
    if (req.query.get('type_') !== 'Local' || req.query.get('sort') !== 'New') return { status: 400, json: { error: 'unexpected listing' } };
    const limit = Number(req.query.get('limit') || 10);
    if (req.path === '/api/v3/community/list') { const p = Number(req.query.get('page') || 1); return { json: { communities: communities.slice((p - 1) * limit, p * limit) } }; }
    if (req.path === '/api/v3/post/list') {
      const newest = [...posts].reverse();
      const from = req.query.get('page_cursor') ? newest.findIndex((x) => `Pid${x.post.id}` === req.query.get('page_cursor')) : 0;
      const rows = newest.slice(from, from + limit);
      const next = newest[from + limit];
      return { json: { posts: rows, next_page: next ? `Pid${next.post.id}` : undefined } };
    }
    if (req.path === '/api/v3/comment/list') { const p = Number(req.query.get('page') || 1); return { json: { comments: [...comments].reverse().slice((p - 1) * limit, p * limit) } }; }
    return { status: 404, json: { error: 'unknown' } };
  };
  const advance = () => { posts.push(post(52)); comments.push(comment(3)); };
  return { handler, key: JWT, advance };
};

module.exports = { createLemmyApi, ORIGIN };
