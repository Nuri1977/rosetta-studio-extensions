'use strict';
// Recorded ClickMeeting answers for the tests, written by hand in the shape of
// ClickMeeting's API documentation (dev.clickmeeting.com/api-doc); NOT
// captured from a real account. Every name in it is made up.
//
// The key goes in the X-Api-Key header. /conferences/active and
// /conferences/inactive answer bare lists of rooms (inactive pages with page,
// 250 a page); sessions and attendees answer bare lists. One 429 on the way.

const ORIGIN = 'https://api.clickmeeting.com';
const KEY = 'cm_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');

const createClickMeetingApi = () => {
  let calls = 0;
  const room = (id, status, k) => ({ id, name: `Webinar ${k}`, name_url: `webinar-${k}`, room_url: `https://acme.clickmeeting.com/webinar-${k}`, embed_room_url: 'https://embed.example/x', status, room_type: k % 2 ? 'webinar' : 'meeting', access_type: 1, permanent_room: k % 5 === 0, registration_enabled: k % 2, lobby_enabled: k % 3 ? '1' : 0, lobby_description: '', timezone: 'Europe/Warsaw', timezone_offset: 3600, room_pin: 123456, access_role_hashes: { listener: 'l', presenter: 'p', host: 'h' }, recorder_list: [], widgets_hash: 'w', starts_at: iso(T0 + k * H), ends_at: iso(T0 + k * H + H), created_at: iso(T0 - 10 * H), updated_at: iso(T0 - 5 * H), settings: { show_on_personal_page: true, thank_you_page_url: '' } });
  const active = [];
  for (let k = 1; k <= 6; k += 1) active.push(room(1000 + k, 'active', k));
  const inactive = [];
  for (let k = 1; k <= 260; k += 1) inactive.push(room(2000 + k, 'inactive', k));
  const sessions = {};
  [1001, 1002, 2001, 2002, 2003].forEach((r, i) => { sessions[r] = Array.from({ length: i + 1 }, (_, j) => ({ id: r * 10 + j, start_date: iso(T0 - (j + 1) * 24 * H), end_date: iso(T0 - (j + 1) * 24 * H + H), max_visitors: 20, total_visitors: 12 + j })); });
  const attendees = (sid) => Array.from({ length: 3 }, (_, j) => ({ uid: `${sid}-u${j}`, nickname: `Guest ${j}`, email: `guest${j}@co.example`, role: j ? 'listener' : 'host', device: 'Mozilla/5.0', rating: j ? '5' : '', rating_comment: '', polls: [] }));
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { errors: [{ message: 'Invalid API key' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests' }] } };
    if (req.path === '/v1/conferences/active') return { json: active };
    if (req.path === '/v1/conferences/inactive') {
      const n = Number(req.query.get('page') || 1);
      return { json: inactive.slice((n - 1) * 250, n * 250) };
    }
    let m = req.path.match(/^\/v1\/conferences\/(\d+)\/sessions$/);
    if (m) return { json: sessions[m[1]] || [] };
    m = req.path.match(/^\/v1\/conferences\/(\d+)\/sessions\/(\d+)\/attendees$/);
    if (m && (sessions[m[1]] || []).some((s) => String(s.id) === m[2])) return { json: attendees(m[2]) };
    return { status: 404, json: { errors: [{ message: 'Not found' }] } };
  };
  const advance = () => {
    sessions[1001].push({ id: 99999, start_date: iso(T0 + H), end_date: iso(T0 + 2 * H), max_visitors: 50, total_visitors: 41 });
    active[0].name = 'Webinar 1 (renamed)';
  };
  return { key: KEY, handler, advance };
};

module.exports = { createClickMeetingApi, ORIGIN };
