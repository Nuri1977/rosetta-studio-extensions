'use strict';
// Recorded Livestorm Public API for the tests, written by hand in the shape
// of Livestorm's API documentation (developers.livestorm.co); NOT captured
// from a real account. Every name in it is made up.
//
// The token goes in the Authorization header as it is. Lists follow JSON:API:
// page[number] (from 0) and page[size] (at most 100), answering
// { data: [{ id, type, attributes }], meta: { record_count, page_count,
// items_per_page } }. Times are seconds since 1970.

const ORIGIN = 'https://api.livestorm.co';
const TOKEN = 'livestorm-recorded-token';
const T0 = Date.UTC(2026, 0, 1) / 1000;

const createLivestormApi = () => {
  let calls = 0;
  const events = Array.from({ length: 14 }, (_, k) => ({ id: `ev-${k}`, type: 'events', attributes: { title: `Webinar ${k}`, slug: `webinar-${k}`, status: k % 5 ? 'published' : 'draft', description: `About ${k}`, language: 'en', registration_link: `https://app.livestorm.co/acme/webinar-${k}`, estimated_duration: 45, sessions_count: 0, recording_enabled: true, recording_public: k % 2 === 0, owner: { id: 'u-1', type: 'people' }, published_at: k % 5 ? T0 + k * 86400 : null, created_at: T0 + k * 86400, updated_at: T0 + k * 86400 } }));
  const sessions = [];
  const addSession = (k) => { sessions.push({ id: `se-${k}`, type: 'sessions', attributes: { event_id: `ev-${k % 14}`, status: k < 200 ? 'past' : 'upcoming', timezone: 'Europe/Paris', name: null, attendees_count: k % 30, registrants_count: (k % 30) * 2, duration: k < 200 ? 3600 : null, estimated_started_at: T0 + k * 7200, started_at: k < 200 ? T0 + k * 7200 : null, ended_at: k < 200 ? T0 + k * 7200 + 3600 : null, canceled_at: null, created_at: T0 + k * 600, updated_at: T0 + k * 600 } }); events[k % 14].attributes.sessions_count += 1; };
  for (let k = 0; k < 205; k += 1) addSession(k);
  const users = [{ id: 'u-1', type: 'people', attributes: { role: 'team_member', email: 'ada@acme.example', first_name: 'Ada', last_name: 'Lee', created_at: T0, updated_at: T0 } }, { id: 'u-2', type: 'people', attributes: { role: 'team_member', email: 'bo@acme.example', first_name: 'Bo', last_name: 'Ray', created_at: T0, updated_at: T0 } }];
  const handler = (req) => {
    if (req.headers.authorization !== TOKEN) return { status: 401, json: { errors: [{ title: 'Unauthorized', detail: 'Invalid API token' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ title: 'Too Many Requests' }] } };
    if (req.path === '/v1/ping') return { json: {} };
    const all = { '/v1/events': events, '/v1/sessions': sessions, '/v1/users': users }[req.path];
    if (!all) return { status: 404, json: { errors: [{ title: 'Not Found' }] } };
    const size = Math.min(Number(req.query.get('page[size]') || 25), 100);
    const page = Number(req.query.get('page[number]') || 0);
    return { json: { data: all.slice(page * size, (page + 1) * size), meta: { record_count: all.length, page_count: Math.max(1, Math.ceil(all.length / size)), items_per_page: size } } };
  };
  return { token: TOKEN, handler, advance: () => { addSession(205); events[2].attributes.title = 'Webinar 2, renamed'; } };
};

module.exports = { createLivestormApi, ORIGIN };
