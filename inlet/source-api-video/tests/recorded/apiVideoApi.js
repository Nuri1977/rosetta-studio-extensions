'use strict';
// Recorded api.video API for the tests, written by hand in the shape of
// api.video's API reference (docs.api.video); NOT captured from a real
// account. Every name and number in it is made up.
//
// API key as the Basic auth user name, empty password, on https://ws.api.video.
// Lists take currentPage and pageSize (up to 100) and answer { data,
// pagination: { currentPage, pageSize, pagesTotal, itemsTotal } }. Errors are
// problem details { type, title, status, detail }; one 429.

const ORIGIN = 'https://ws.api.video';
const KEY = 'recordedApiVideoKey';

const createApiVideoApi = () => {
  let calls = 0;
  const lists = {
    videos: [],
    'live-streams': [{ liveStreamId: 'li400mYKSgQ6xs7taUeSaEKr', name: 'Weekly town hall', streamKey: 'never-read', public: true, broadcasting: false, playerId: 'pl45d5vFFGrfdXpGTDvhBuDw', assets: { hls: 'https://live.api.video/li400mYKSgQ6xs7taUeSaEKr.m3u8' }, createdAt: '2026-01-04T10:00:00+00:00', updatedAt: '2026-01-04T10:00:00+00:00' }],
    players: [{ playerId: 'pl45d5vFFGrfdXpGTDvhBuDw', name: 'Brand player', enableApi: true, enableControls: true, forceAutoplay: false, hideTitle: false, forceLoop: false, assets: { logo: null, link: 'https://example.com' }, createdAt: '2026-01-03T10:00:00+00:00', updatedAt: '2026-01-03T10:00:00+00:00' }],
    webhooks: [{ webhookId: 'webhook_XXXXXXXXXXXXXXX', url: 'https://hooks.example.com/video', events: ['video.encoding.quality.completed'], createdAt: '2026-01-05T10:00:00+00:00' }],
  };
  const add = (k) => lists.videos.push({ videoId: `vi${String(k).padStart(6, '0')}Recorded`, title: `Lesson ${k}`, description: '', public: k % 4 !== 0, panoramic: false, mp4Support: true, discarded: false, language: 'en', playerId: 'pl45d5vFFGrfdXpGTDvhBuDw', tags: ['course'], metadata: [{ key: 'module', value: String(Math.floor(k / 10)) }], source: { type: 'upload', uri: `/videos/vi${k}/source` }, assets: { mp4: `https://vod.api.video/vod/vi${k}/mp4/source.mp4` }, publishedAt: '2026-01-06T10:00:00+00:00', createdAt: '2026-01-06T10:00:00+00:00', updatedAt: '2026-01-07T10:00:00+00:00' });
  for (let k = 0; k < 230; k += 1) add(k);
  const auth = `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`;
  const handler = (req) => {
    if (req.headers.authorization !== auth) return { status: 401, json: { type: 'https://docs.api.video/reference/authentication-invalid', title: 'The API key is invalid.', status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'https://docs.api.video/reference/too-many-requests', title: 'Too many requests.', status: 429 } };
    const list = lists[req.path.slice(1)];
    if (!list) return { status: 404, json: { title: 'Not found.', status: 404 } };
    const size = Number(req.query.get('pageSize') || 25);
    const p = Number(req.query.get('currentPage') || 1);
    const data = list.slice((p - 1) * size, p * size);
    return { json: { data, pagination: { currentPage: p, pageSize: size, pagesTotal: Math.max(1, Math.ceil(list.length / size)), itemsTotal: list.length, currentPageItems: data.length, links: [] } } };
  };
  return { key: KEY, handler, advance: () => add(230) };
};

module.exports = { createApiVideoApi, ORIGIN };
