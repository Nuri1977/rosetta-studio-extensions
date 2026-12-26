'use strict';
// Recorded SproutVideo API for the tests, written by hand in the shape of the
// SproutVideo API documentation (sproutvideo.com/docs/api.html); NOT captured
// from a real account. Every name and number in it is made up.
//
// API key (SproutVideo-Api-Key header) on https://api.sproutvideo.com/v1. Lists
// take page and per_page (up to 100) and answer { total, next_page,
// previous_page, <list>: [...] }. Errors are { error }; one 429.

const ORIGIN = 'https://api.sproutvideo.com';
const KEY = 'recorded_sproutvideo_key';

const createSproutvideoApi = () => {
  let calls = 0;
  const lists = {
    videos: [],
    playlists: [{ id: 'a49cd7b31e1e', title: 'Onboarding', description: 'New customer videos', privacy: 0, password: 'never-stored', security_token: 'never-stored', videos: ['a09ddb20171ee7c228', 'a09ddb20171ee7c229'], created_at: '2026-01-02T10:00:00-05:00', updated_at: '2026-01-03T10:00:00-05:00' }],
    tags: [{ id: '50a6c2e4ec28', name: 'tutorial', videos: ['a09ddb20171ee7c228'], created_at: '2026-01-02T10:00:00-05:00', updated_at: '2026-01-02T10:00:00-05:00' }],
  };
  const add = (k) => lists.videos.push({ id: `a09ddb20171ee7c${String(228 + k).padStart(3, '0')}`, title: `Lesson ${k}`, description: '', state: k % 20 ? 'deployed' : 'processing', privacy: 2, duration: 61.5 + k, width: 1920, height: 1080, plays: k * 3, progress: 100, tags: ['50a6c2e4ec28'], folder_id: null, requires_signed_embeds: false, embed_code: '<iframe></iframe>', security_token: 'never-stored', assets: { thumbnails: [] }, created_at: '2026-01-04T10:00:00-05:00', updated_at: '2026-01-05T10:00:00-05:00' });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers['sproutvideo-api-key'] !== KEY) return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    const name = req.path.replace('/v1/', '');
    const list = lists[name];
    if (!list) return { status: 404, json: { error: 'Not found' } };
    const per = Math.min(Number(req.query.get('per_page') || 25), 100);
    const p = Number(req.query.get('page') || 1);
    const link = (n) => `${ORIGIN}${req.path}?page=${n}&per_page=${per}`;
    return { json: { total: list.length, next_page: p * per < list.length ? link(p + 1) : null, previous_page: p > 1 ? link(p - 1) : null, [name]: list.slice((p - 1) * per, p * per) } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createSproutvideoApi, ORIGIN };
