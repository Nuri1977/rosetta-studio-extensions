'use strict';
// Recorded Teamup Calendar API for the tests, written by hand in the shape of
// Teamup's API documentation (apidocs.teamup.com); NOT captured from a real
// calendar. Every name in it is made up.
//
// Teamup-Token header with the API key; requests go to
// api.teamup.com/<calendar key>/. Events take startDate and endDate
// (YYYY-MM-DD) and answer { events, timestamp }; sub-calendars answer
// { subcalendars }. Errors are { error: { id, title, message } }; one 429.

const ORIGIN = 'https://api.teamup.com';
const KEY = 'teamup_recorded_key';
const CAL = 'ksrecorded';
const iso = (t) => new Date(t).toISOString().replace('.000Z', '+00:00');
const DAY = 86400000;

const createTeamupApi = () => {
  let calls = 0;
  const now = Date.now();
  const subcalendars = [1, 2, 3].map((k) => ({ id: k, name: `Room ${k}`, active: k !== 3, color: k * 3, overlap: k === 1, type: 0, readonly: false, attributes: [], creation_dt: iso(now - 400 * DAY), update_dt: iso(now - 400 * DAY) }));
  const events = [];
  const add = (k, at) => events.push({ id: `${1000 + k}`, series_id: null, remote_id: null, subcalendar_id: (k % 3) + 1, subcalendar_ids: [(k % 3) + 1], title: `Event ${k}`, who: 'Ana', location: k % 2 ? 'Office' : '', notes: '<p>Bring slides</p>', all_day: k % 10 === 0, rrule: '', tz: 'Europe/Skopje', start_dt: iso(at), end_dt: iso(at + 3600000), ristart_dt: null, readonly: false, version: 'v1', custom: {}, creation_dt: iso(at - DAY), update_dt: null, delete_dt: null });
  // One event every two days, from about 300 days back to 300 days ahead.
  for (let k = 0; k < 300; k += 1) add(k, now - 300 * DAY + k * 2 * DAY + 3600000);
  add(300, now - 800 * DAY); // before the start date, never read
  const handler = (req) => {
    if (req.headers['teamup-token'] !== KEY) return { status: 401, json: { error: { id: 'no_permission', title: 'Unauthorized', message: 'Invalid API key' } } };
    if (!req.path.startsWith(`/${CAL}/`)) return { status: 404, json: { error: { id: 'calendar_not_found', title: 'Not found', message: 'Calendar not found' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { id: 'rate_limit', title: 'Too many requests', message: 'Slow down' } } };
    const p = req.path.slice(CAL.length + 1);
    if (p === '/subcalendars') return { json: { subcalendars } };
    if (p === '/events') {
      const from = Date.parse(req.query.get('startDate'));
      const to = Date.parse(req.query.get('endDate')) + DAY;
      return { json: { events: events.filter((e) => Date.parse(e.start_dt) >= from && Date.parse(e.start_dt) < to), timestamp: Math.floor(now / 1000) } };
    }
    return { status: 404, json: { error: { id: 'not_found', title: 'Not found', message: 'Not found' } } };
  };
  return { key: KEY, cal: CAL, handler, advance: () => { add(301, now + 5 * DAY); events[3].title = 'Event 3, moved'; } };
};

module.exports = { createTeamupApi, ORIGIN };
