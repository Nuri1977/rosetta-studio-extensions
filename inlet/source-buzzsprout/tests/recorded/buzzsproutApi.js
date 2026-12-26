'use strict';
// Recorded Buzzsprout API for the tests, written by hand in the shape of
// Buzzsprout's API documentation (github.com/buzzsprout/buzzsprout-api); NOT
// captured from a real account. Every name and address in it is made up.
//
// Authorization: Token token=… header. Podcasts and each podcast's episodes
// come whole as arrays. Errors are { error }; one 429.

const ORIGIN = 'https://www.buzzsprout.com';
const TOKEN = 'bz_recorded';
const DAY = 24 * 3600 * 1000;

const createBuzzsproutApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * DAY;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', '-00:00');
  const podcast = (id) => ({ id, title: `Podcast ${id}`, author: 'Host', description: 'Weekly talk', website_address: `https://pod${id}.example.com`, contact_email: `pod${id}@example.com`, explicit: false, main_category: 'Technology', sub_category: '', language: 'en', time_zone: 'Europe/Skopje', image_url: null });
  const podcasts = [podcast(901), podcast(902)];
  const episode = (p, k) => ({ id: p * 100 + k, title: `Episode ${k}`, audio_url: `https://www.buzzsprout.com/${p}/${k}.mp3`, artwork_url: null, description: '<p>Notes</p>', summary: 'Notes', artist: 'Host', tags: k % 2 ? 'data,tools' : '', published_at: iso(T0 + k * DAY), duration: 1500 + k, hq: true, magic_mastering: k % 3 === 0, guid: `Buzzsprout-${p}-${k}`, inactive_at: null, episode_number: k, season_number: k > 30 ? 2 : 1, episode_type: 'full', explicit: false, private: false, total_plays: 100 - k });
  const episodes = { 901: Array.from({ length: 60 }, (_, k) => episode(901, k + 1)), 902: [] };
  const handler = (req) => {
    if (req.headers.authorization !== `Token token=${TOKEN}`) return { status: 401, json: { error: 'Access denied' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate limit exceeded' } };
    if (req.path === '/api/podcasts.json') return { json: podcasts };
    const m = req.path.match(/^\/api\/(\d+)\/episodes\.json$/);
    if (m && episodes[m[1]]) return { json: episodes[m[1]] };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, token: TOKEN, advance: () => { episodes[901][0].total_plays += 5; episodes[902].push(episode(902, 1)); } };
};

module.exports = { createBuzzsproutApi, ORIGIN };
