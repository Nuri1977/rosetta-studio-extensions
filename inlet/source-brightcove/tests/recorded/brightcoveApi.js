'use strict';
// Recorded Brightcove answers for the tests, written by hand in the shape of
// Brightcove's API documentation (apis.support.brightcove.com: OAuth, CMS,
// Player Management and Analytics APIs); NOT captured from a real account.
// Every name in it is made up.
//
// Client credentials (Basic) at oauth.brightcove.com/v4/access_token for a
// Bearer token. CMS lists are plain arrays with limit/offset; players are
// { items, item_count }; analytics is { item_count, items, summary } with
// limit/offset. Errors are [{ error_code, message }]; one 429 on the way.

const OAUTH = 'https://oauth.brightcove.com';
const CMS = 'https://cms.api.brightcove.com';
const PLAYERS = 'https://players.api.brightcove.com';
const ANALYTICS = 'https://analytics.api.brightcove.com';
const ACCOUNT = '6400000000001';
const ID = 'bc-client-id';
const SECRET = 'bc-client-secret';
const TOKEN = 'bc-access-token';
const D = 86400000;
const iso = (t) => new Date(t).toISOString();
const day = (t) => new Date(t).toISOString().slice(0, 10);

const createBrightcoveApi = () => {
  const T0 = Math.floor(Date.now() / D) * D - 2 * D;
  let calls = 0;
  const videos = [];
  for (let k = 1; k <= 340; k += 1) videos.push({ id: `${6300000000000 + k}`, account_id: ACCOUNT, name: `Clip ${k}`, description: 'Short clip', long_description: null, reference_id: k % 5 ? `ref-${k}` : null, state: k % 17 ? 'ACTIVE' : 'INACTIVE', duration: 30000 + k * 100, folder_id: k % 2 ? 'f-1' : null, tags: ['demo'], custom_fields: { genre: 'news' }, economics: 'AD_SUPPORTED', delivery_type: 'dynamic_origin', has_digital_master: true, original_filename: `clip${k}.mp4`, published_at: iso(T0 - k * D / 4), created_at: iso(T0 - k * D / 4), updated_at: iso(T0 - k * D / 8) });
  const playlists = [];
  for (let k = 1; k <= 12; k += 1) playlists.push({ id: `${1700000000000 + k}`, account_id: ACCOUNT, name: `Playlist ${k}`, description: null, reference_id: null, type: k % 2 ? 'EXPLICIT' : 'ACTIVATED_NEWEST_TO_OLDEST', favorite: k === 1, search: k % 2 ? null : '+tags:demo', video_ids: k % 2 ? [videos[k].id] : null, created_at: iso(T0 - k * D), updated_at: iso(T0 - k * D / 2) });
  const folders = [{ id: 'f-1', account_id: ACCOUNT, name: 'News', video_count: 170, created_at: iso(T0 - 90 * D), updated_at: iso(T0 - D) }, { id: 'f-2', account_id: ACCOUNT, name: 'Archive', video_count: 0, created_at: iso(T0 - 90 * D), updated_at: iso(T0 - 9 * D) }];
  const players = [{ id: 'default', name: 'Brightcove Default Player', description: null, url: `https://players.brightcove.net/${ACCOUNT}/default_default/index.html`, embed_count: 1, branches: { master: { configuration: { player: { template: { version: '7.12.0' } } } } }, created_at: iso(T0 - 300 * D), last_published_at: iso(T0 - 10 * D) }, { id: 'aBcD123', name: 'Site player', description: 'Main site', url: `https://players.brightcove.net/${ACCOUNT}/aBcD123_default/index.html`, embed_count: 2, branches: { master: { configuration: { player: { template: { version: '7.13.1' } } } } }, created_at: iso(T0 - 100 * D), last_published_at: iso(T0 - 3 * D) }];
  const stats = [];
  for (let d = 0; d < 40; d += 1) for (let v = 1; v <= 40; v += 1) stats.push({ date: day(T0 - d * D), video: videos[v].id, video_name: videos[v].name, video_view: 10 * v + d, video_impression: 30 * v, play_rate: 0.33, engagement_score: 61.5, video_seconds_viewed: 300 * v, video_engagement_100: 22.5 });
  const handler = (req) => {
    if (req.path === '/v4/access_token') {
      if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${SECRET}`).toString('base64')}` || (req.body || {}).grant_type !== 'client_credentials') return { status: 401, json: { error: 'invalid_client', error_description: 'The "client_id" parameter is missing, does not name a client registration that is applicable for the requested call, or is not properly authenticated.' } };
      return { json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 300 } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: [{ error_code: 'UNAUTHORIZED', message: 'Permission denied.' }] };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: [{ error_code: 'TOO_MANY_REQUESTS', message: 'Too many requests.' }] };
    const off = Number(req.query.get('offset') || 0); const lim = Number(req.query.get('limit') || 20);
    const cms = `/v1/accounts/${ACCOUNT}`;
    if (req.path === `${cms}/counts/videos`) return { json: { count: videos.length } };
    if (req.path === `${cms}/videos`) { if (lim > 100) return { status: 400, json: [{ error_code: 'ILLEGAL_QUERY', message: 'limit over 100' }] }; return { json: [...videos].sort((a, b) => a.updated_at.localeCompare(b.updated_at)).slice(off, off + lim) }; }
    if (req.path === `${cms}/playlists`) return { json: playlists.slice(off, off + lim) };
    if (req.path === `${cms}/folders`) return { json: folders };
    if (req.path === `/v2/accounts/${ACCOUNT}/players`) return { json: { items: players, item_count: players.length } };
    if (req.path === '/v1/data') {
      if (req.query.get('accounts') !== ACCOUNT) return { status: 400, json: [{ error_code: 'BAD_REQUEST', message: 'accounts is required' }] };
      const from = req.query.get('from'); const to = req.query.get('to');
      const rows = stats.filter((s) => s.date >= from && s.date <= to).sort((a, b) => a.date.localeCompare(b.date) || a.video.localeCompare(b.video));
      return { json: { item_count: rows.length, items: rows.slice(off, off + lim), summary: {} } };
    }
    return { status: 404, json: [{ error_code: 'RESOURCE_NOT_FOUND', message: 'Not found.' }] };
  };
  const advance = () => {
    videos.push({ ...videos[0], id: '6399999999999', name: 'New clip', updated_at: iso(T0 + D) });
    for (let v = 1; v <= 40; v += 1) stats.push({ ...stats[v - 1], date: day(T0 + D) });
  };
  return { account: ACCOUNT, id: ID, secret: SECRET, start: day(T0 - 39 * D), handler, advance };
};

module.exports = { createBrightcoveApi, OAUTH, CMS, PLAYERS, ANALYTICS };
