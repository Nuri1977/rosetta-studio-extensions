'use strict';
// Recorded Connecteam API for the tests, written by hand in the shape of
// Connecteam's API documentation (developer.connecteam.com); NOT captured
// from a real account. Every name in it is made up.
//
// X-API-KEY header on api.connecteam.com. Answers are { requestId, data:
// { users | schedulers | shifts | ... }, paging: { offset } }; lists take
// limit and offset. Shifts take startTime and endTime (Unix seconds); time
// activities take startDate and endDate and group shifts by user. Errors are
// { detail }; one 429 on the way.

const ORIGIN = 'https://api.connecteam.com';
const KEY = 'connecteam_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const D = 24 * H;
const unix = (t) => Math.floor(t / 1000);

const createConnecteamApi = () => {
  let calls = 0;
  const users = [];
  for (let k = 1; k <= 130; k += 1) users.push({ userId: k, firstName: 'Kim', lastName: `${k}`, email: `kim${k}@co.example`, userType: k === 1 ? 'owner' : 'user', isArchived: k > 125, createdAt: unix(T0 - 100 * D), modifiedAt: unix(T0 - 100 * D), lastLogin: unix(T0) });
  const shifts = { 11: [], 12: [] };
  for (let k = 0; k < 40; k += 1) shifts[11].push({ id: `s${k}`, title: 'Morning', startTime: unix(T0 + k * D + 8 * H), endTime: unix(T0 + k * D + 16 * H), timezone: 'America/New_York', isOpenShift: k % 8 === 0, isPublished: true, assignedUserIds: k % 8 ? [1 + (k % 5)] : [], jobId: 'j1', breaks: [], createdAt: unix(T0 - D), updatedAt: unix(T0 - D) });
  const activities = (from, to) => [1, 2].map((userId) => ({ userId, shifts: [0, 1, 2].map((k) => ({ id: `t${userId}-${k}`, start: { timestamp: unix(T0 + k * D + 8 * H), timezone: 'America/New_York' }, end: { timestamp: unix(T0 + k * D + 16 * H), timezone: 'America/New_York' }, jobId: 'j1', isAutoClockOut: k === 2, createdAt: unix(T0 + k * D + 8 * H), modifiedAt: unix(T0 + k * D + 16 * H) })).filter((s) => s.start.timestamp * 1000 >= Date.parse(from) && s.start.timestamp * 1000 < Date.parse(to) + D) }));
  const page = (key, rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 10), 100);
    const offset = Number(q.get('offset') || 0);
    return { json: { requestId: 'r1', data: { [key]: rows.slice(offset, offset + limit) }, paging: { offset: offset + limit } } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { detail: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Too many requests' } };
    const p = req.path;
    if (p === '/users/v1/users') return page('users', users, req.query);
    if (p === '/scheduler/v1/schedulers') return { json: { requestId: 'r1', data: { schedulers: [{ schedulerId: 11, name: 'Front desk', isArchived: false, timezone: 'America/New_York' }, { schedulerId: 12, name: 'Old', isArchived: true, timezone: 'America/New_York' }] } } };
    if (p === '/time-clock/v1/time-clocks') return { json: { requestId: 'r1', data: { timeClocks: [{ id: 21, name: 'Main clock', isArchived: false }] } } };
    if (p === '/jobs/v1/jobs') return page('jobs', [{ jobId: 'j1', title: 'Front desk', code: 'FD', color: '#2b6cf6', isDeleted: false, parentId: null }], req.query);
    let m = p.match(/^\/scheduler\/v1\/schedulers\/(\d+)\/shifts$/);
    if (m && shifts[m[1]]) {
      const from = Number(req.query.get('startTime'));
      const to = Number(req.query.get('endTime'));
      if (!from || !to) return { status: 400, json: { detail: 'startTime and endTime are required' } };
      return page('shifts', shifts[m[1]].filter((s) => s.startTime >= from && s.startTime < to), req.query);
    }
    m = p.match(/^\/time-clock\/v1\/time-clocks\/21\/time-activities$/);
    if (m) return { json: { requestId: 'r1', data: { timeActivitiesByUsers: activities(req.query.get('startDate'), req.query.get('endDate')) } } };
    return { status: 404, json: { detail: 'Not found' } };
  };
  const advance = () => { users[1].lastName = 'Renamed'; };
  return { key: KEY, handler, advance };
};

module.exports = { createConnecteamApi, ORIGIN };
