'use strict';
// Recorded Tautulli API v2 for the tests, written by hand in the shape of
// Tautulli's API documentation (github.com/Tautulli/Tautulli/wiki/Tautulli-API-Reference);
// NOT captured from a real server. Every name and ID in it is made up.
//
// One address, /api/v2, with apikey and cmd in the query. Answers are
// { response: { result, message, data } }; times are Unix seconds and many
// numbers come as text, as Tautulli sends them. History pages with start and
// length and takes after=YYYY-MM-DD (that day included).

const ORIGIN = 'https://tautulli.example.com';
const KEY = 'tautulli_recorded';

const createTautulliApi = () => {
  let calls = 0;
  const base = 1790841600; // 2026-10-01T08:00:00Z
  const play = (k) => ({ reference_id: k, row_id: k, id: k, date: base + k * 3600, started: base + k * 3600, stopped: base + k * 3600 + 1800, duration: 1800, paused_counter: 0, user_id: 100 + (k % 3), user: `user${k % 3}`, friendly_name: `User ${k % 3}`, platform: 'Chrome', product: 'Plex Web', player: 'Chrome', ip_address: '10.0.0.5', live: 0, machine_id: 'm1', media_type: k % 2 ? 'episode' : 'movie', rating_key: String(4000 + k), parent_rating_key: k % 2 ? 300 : '', grandparent_rating_key: k % 2 ? 200 : '', full_title: `Title ${k}`, title: `Title ${k}`, parent_title: '', grandparent_title: k % 2 ? 'Show' : '', original_title: '', year: 2020, media_index: k % 2 ? k : '', parent_media_index: k % 2 ? 1 : '', thumb: '/t', originally_available_at: '2020-01-01', guid: 'x', transcode_decision: k % 4 ? 'direct play' : 'transcode', percent_complete: 100, watched_status: 1, group_count: 1, group_ids: String(k), state: null, session_key: null });
  const plays = Array.from({ length: 101 }, (_, k) => play(k + 1));
  const users = [{ row_id: 1, user_id: 100, username: 'owner', friendly_name: 'Owner', thumb: '', email: 'owner@example.com', is_active: 1, is_admin: 1, is_home_user: 1, is_allow_sync: 1, is_restricted: 0, do_notify: 1, keep_history: 1, allow_guest: 0, server_token: 'secret', shared_libraries: ['1', '2'], filter_all: '', filter_movies: '', filter_tv: '', filter_music: '', filter_photos: '' }, { row_id: 2, user_id: 101, username: 'friend', friendly_name: 'Friend', thumb: '', email: 'friend@example.com', is_active: 1, is_admin: 0, is_home_user: 0, is_allow_sync: 0, is_restricted: 0, do_notify: 1, keep_history: 1, allow_guest: 0, server_token: 'secret2', shared_libraries: ['1'], filter_all: '', filter_movies: '', filter_tv: '', filter_music: '', filter_photos: '' }];
  const libraries = [{ section_id: '1', section_name: 'Movies', section_type: 'movie', agent: 'tv.plex.agents.movie', thumb: '', art: '', count: '120', is_active: 1 }, { section_id: '2', section_name: 'TV Shows', section_type: 'show', agent: 'tv.plex.agents.series', thumb: '', art: '', count: '30', parent_count: '80', child_count: '900', is_active: 1 }];
  const added = [{ added_at: String(base), media_type: 'movie', rating_key: '5001', parent_rating_key: '', grandparent_rating_key: '', title: 'New Movie', parent_title: '', grandparent_title: '', full_title: 'New Movie', year: '2026', media_index: '', parent_media_index: '', section_id: '1', library_name: 'Movies', thumb: '' }];
  const ok = (data) => ({ json: { response: { result: 'success', message: null, data } } });
  const handler = (req) => {
    if (req.path !== '/api/v2') return { status: 404, json: { response: { result: 'error', message: 'Not found', data: {} } } };
    if (req.query.get('apikey') !== KEY) return { status: 401, json: { response: { result: 'error', message: 'Invalid apikey', data: {} } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { response: { result: 'error', message: 'slow down', data: {} } } };
    const c = req.query.get('cmd');
    if (c === 'get_tautulli_info') return ok({ tautulli_version: 'v2.15.0', tautulli_install_type: 'docker' });
    if (c === 'get_history') {
      const after = req.query.get('after'); const start = Number(req.query.get('start') || 0); const length = Number(req.query.get('length') || 25);
      const cut = after ? Date.parse(`${after}T00:00:00Z`) / 1000 : 0; // after includes the day
      const rows = plays.filter((p) => p.date >= cut);
      return ok({ recordsFiltered: rows.length, recordsTotal: plays.length, draw: 1, total_duration: '50 hrs', filter_duration: '1 hr', data: rows.slice(start, start + length) });
    }
    if (c === 'get_users') return ok(users);
    if (c === 'get_libraries') return ok(libraries);
    if (c === 'get_recently_added') return ok({ recently_added: added });
    return { json: { response: { result: 'error', message: 'Unknown command', data: {} } } };
  };
  const advance = () => { plays.push(play(102)); added.push({ ...added[0], rating_key: '5002', title: 'Newer Movie', full_title: 'Newer Movie', added_at: String(base + 86400) }); };
  return { handler, key: KEY, advance };
};

module.exports = { createTautulliApi, ORIGIN };
