'use strict';
// Recorded Mattermost API for the tests, written by hand in the shape of the
// Mattermost REST API v4 documentation (its OpenAPI description); NOT captured
// from a real server. Every name and number in it is made up.
//
// Personal access token (Authorization: Bearer <token>) on
// https://chat.example.com/api/v4. Lists take page (from 0) and per_page (up to
// 200) and answer a bare list; times are milliseconds, and delete_at is 0 for
// what is not deleted. Errors are { id, message, status_code }; one 429.

const ORIGIN = 'https://chat.example.com';
const KEY = 'recorded_mattermost_token';

const createMattermostApi = () => {
  let calls = 0;
  const users = [];
  const teams = [
    { id: 'team1aaaaaaaaaaaaaaaaaaaaa', create_at: 1767225600000, update_at: 1767225600000, delete_at: 0, display_name: 'Engineering', name: 'engineering', description: '', type: 'O', allowed_domains: '', allow_open_invite: true },
    { id: 'team2bbbbbbbbbbbbbbbbbbbbb', create_at: 1767225600000, update_at: 1767225600000, delete_at: 0, display_name: 'Sales', name: 'sales', description: 'Deals', type: 'I', allowed_domains: 'example.com', allow_open_invite: false },
  ];
  const channels = {
    team1aaaaaaaaaaaaaaaaaaaaa: [{ id: 'chan1', team_id: 'team1aaaaaaaaaaaaaaaaaaaaa', type: 'O', display_name: 'Town Square', name: 'town-square', header: '', purpose: '', creator_id: '', last_post_at: 1767312000000, total_msg_count: 120, create_at: 1767225600000, update_at: 1767225600000, delete_at: 0 }, { id: 'chan2', team_id: 'team1aaaaaaaaaaaaaaaaaaaaa', type: 'O', display_name: 'Releases', name: 'releases', header: 'Ship notes', purpose: '', creator_id: 'user00000', last_post_at: 1767312000000, total_msg_count: 8, create_at: 1767225600000, update_at: 1767225600000, delete_at: 1767398400000 }],
    team2bbbbbbbbbbbbbbbbbbbbb: [{ id: 'chan3', team_id: 'team2bbbbbbbbbbbbbbbbbbbbb', type: 'O', display_name: 'Town Square', name: 'town-square', header: '', purpose: '', creator_id: '', last_post_at: 1767312000000, total_msg_count: 40, create_at: 1767225600000, update_at: 1767225600000, delete_at: 0 }],
  };
  const add = (k) => users.push({ id: `user${String(k).padStart(5, '0')}`, create_at: 1767225600000 + k * 1000, update_at: 1767225600000 + k * 1000, delete_at: k === 9 ? 1767398400000 : 0, username: `user${k}`, first_name: `First${k}`, last_name: 'Doe', nickname: '', email: `user${k}@example.com`, auth_service: '', roles: k === 0 ? 'system_admin system_user' : 'system_user', locale: 'en', position: '', is_bot: false, mfa_active: false, timezone: { useAutomaticTimezone: 'true', automaticTimezone: 'Europe/Skopje', manualTimezone: '' } });
  for (let k = 0; k < 415; k += 1) add(k);
  const page = (req, list) => {
    const per = Number(req.query.get('per_page') || 60);
    if (per > 200) return { status: 400, json: { id: 'api.context.invalid_url_param.app_error', message: 'Invalid per_page', status_code: 400 } };
    const p = Number(req.query.get('page') || 0);
    return { json: list.slice(p * per, (p + 1) * per) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { id: 'api.context.session_expired.app_error', message: 'Invalid or expired session, please login again.', status_code: 401 } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { id: 'api.context.rate_limit', message: 'Too many requests', status_code: 429 } };
    if (req.path === '/api/v4/users/me') return { json: users[0] };
    if (req.path === '/api/v4/users') return page(req, users);
    if (req.path === '/api/v4/teams') return page(req, teams);
    const m = req.path.match(/^\/api\/v4\/teams\/([^/]+)\/channels$/);
    if (m && channels[m[1]]) return page(req, channels[m[1]]);
    return { status: 404, json: { id: 'api.context.404.app_error', message: 'Sorry, we could not find the page.', status_code: 404 } };
  };
  return { key: KEY, handler, advance: () => add(415) };
};

module.exports = { createMattermostApi, ORIGIN };
