'use strict';
// Recorded PeerTube REST API for the tests, written by hand in the shape of
// PeerTube's API documentation (docs.joinpeertube.org/api-rest-reference.html);
// NOT captured from a real instance. Every name and address in it is made up.
//
// Public endpoints, no sign-in. Lists are { total, data }, paged by start and
// count. Errors are problem documents { type, title, detail, status }; one 429.

const ORIGIN = 'https://tube.example.org';
const DAY = 24 * 3600 * 1000;

const createPeerTubeApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const account = { id: 3, name: 'ana', displayName: 'Ana', host: 'tube.example.org', url: `${ORIGIN}/accounts/ana`, followersCount: 42, followingCount: 2, createdAt: iso(T0) };
  const channels = [1, 2].map((id) => ({ id, name: `ana_ch${id}`, displayName: `Channel ${id}`, description: null, support: null, followersCount: 10 * id, followingCount: 0, isLocal: true, host: 'tube.example.org', url: `${ORIGIN}/video-channels/ana_ch${id}`, createdAt: iso(T0), updatedAt: iso(T0) }));
  const label = (id, l) => ({ id, label: l });
  const video = (id, k) => ({ id, uuid: `9c9de5e8-0a1e-484a-b099-${String(id).padStart(12, '0')}`, shortUUID: `s${id}`, name: `Video ${id}`, description: 'A talk', category: label(15, 'Science & Technology'), licence: label(1, 'Attribution'), language: label('en', 'English'), privacy: label(1, 'Public'), nsfw: false, isLive: false, duration: 600 + id, views: id * 10, likes: id % 7, dislikes: 0, publishedAt: iso(T0 + k * DAY), originallyPublishedAt: null, createdAt: iso(T0 + k * DAY), updatedAt: iso(T0 + k * DAY), url: `${ORIGIN}/videos/watch/s${id}`, channel: { id: channels[id % 2].id, name: channels[id % 2].name }, account: { id: 3, name: 'ana' } });
  const videos = Array.from({ length: 105 }, (_, k) => video(k + 1, k + 1));
  const playlists = [{ id: 1, uuid: 'p1', shortUUID: 'p1', displayName: 'Talks', description: null, privacy: label(1, 'Public'), type: label(1, 'Regular'), videosLength: 12, videoChannel: { name: 'ana_ch1' }, url: `${ORIGIN}/w/p/p1`, createdAt: iso(T0), updatedAt: iso(T0) }];
  const comments = {};
  const comment = (vid, n) => ({ id: vid * 10 + n, url: `${ORIGIN}/videos/watch/s${vid}/comments/${vid * 10 + n}`, text: `Nice ${n}`, threadId: vid * 10 + n, inReplyToCommentId: null, videoId: vid, createdAt: iso(T0), updatedAt: iso(T0), deletedAt: null, isDeleted: false, totalReplies: 0, account: { name: 'bob', host: 'other.example' } });
  videos.slice(0, 3).forEach((v) => { comments[v.uuid] = [comment(v.id, 1), comment(v.id, 2)]; });
  const page = (all, req) => { const s = Number(req.query.get('start') || 0); const c = Number(req.query.get('count') || 15); return { json: { total: all.length, data: all.slice(s, s + c) } }; };
  const handler = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'about:blank', title: 'Too Many Requests', detail: 'Too many requests, please try again later.', status: 429 } };
    const m = req.path.match(/^\/api\/v1\/accounts\/([^/]+)(\/.*)?$/);
    if (m) {
      if (decodeURIComponent(m[1]) !== 'ana') return { status: 404, json: { type: 'about:blank', title: 'Not Found', detail: 'Account not found', status: 404 } };
      if (!m[2]) return { json: account };
      if (m[2] === '/videos') return page([...videos].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)), req);
      if (m[2] === '/video-channels') return page(channels, req);
      if (m[2] === '/video-playlists') return page(playlists, req);
    }
    const c = req.path.match(/^\/api\/v1\/videos\/([^/]+)\/comment-threads$/);
    if (c) return { json: { ...page(comments[c[1]] || [], req).json, totalNotDeletedComments: (comments[c[1]] || []).length } };
    return { status: 404, json: { type: 'about:blank', title: 'Not Found', detail: 'Not found', status: 404 } };
  };
  const advance = () => {
    videos.push(video(106, 0)); videos[105].publishedAt = iso(Date.now());
    videos[0] = { ...videos[0], views: 999 };
    comments[videos[105].uuid] = [comment(106, 1)];
  };
  return { handler, advance };
};

module.exports = { createPeerTubeApi, ORIGIN };
