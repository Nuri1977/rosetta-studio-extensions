'use strict';
// Recorded Webex REST API (v1) for the tests, written by hand in the shape of
// the Webex developer documentation; NOT captured from Webex. Every name and
// address in it is made up.
//
// Bearer token. Lists answer { items } and page with ?max and a Link header
// (rel="next"); meetings and recordings take ?from and ?to (ISO times).
// Errors are { message, errors: [{ description }], trackingId }; one 429.

const ORIGIN = 'https://webexapis.com';
const TOKEN = 'webex-recorded-token';
const DAY = 24 * 3600 * 1000;

const createWebexApi = () => {
  let calls = 0;
  const T0 = Date.now() - 80 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const room = (k) => ({ id: `room-${k}`, title: `Space ${k}`, type: k === 1 ? 'direct' : 'group', isLocked: false, teamId: k === 2 ? 'team-1' : undefined, lastActivity: iso(T0 + k * DAY), creatorId: 'p-1', created: iso(T0), ownerId: 'org-1', isPublic: false, isReadOnly: false });
  const rooms = Array.from({ length: 3 }, (_, k) => room(k + 1));
  const teams = [{ id: 'team-1', name: 'Platform', creatorId: 'p-1', created: iso(T0), description: 'Platform team' }];
  const mem = (r, k) => ({ id: `m-${r}-${k}`, roomId: r, personId: `p-${k}`, personEmail: `p${k}@example.com`, personDisplayName: `Person ${k}`, personOrgId: 'org-1', isModerator: k === 1, isMonitor: false, isRoomHidden: false, roomType: r === 'room-1' ? 'direct' : 'group', created: iso(T0) });
  const members = { 'room-1': [mem('room-1', 1), mem('room-1', 2)], 'room-2': Array.from({ length: 5 }, (_, k) => mem('room-2', k + 1)), 'room-3': [mem('room-3', 1)] };
  const meeting = (k) => ({ id: `mt-${k}`, meetingSeriesId: 'series-1', meetingNumber: `2650${k}`, title: `Standup ${k}`, meetingType: 'meeting', state: 'ended', timezone: 'UTC', start: iso(T0 + k * DAY), end: iso(T0 + k * DAY + 15 * 60000), hostUserId: 'p-1', hostDisplayName: 'Person 1', hostEmail: 'p1@example.com', siteUrl: 'acme.webex.com', webLink: `https://acme.webex.com/acme/j.php?MTID=${k}`, scheduledType: 'meeting', hasRecording: k % 10 === 0, password: 'not-read' });
  const meetings = Array.from({ length: 75 }, (_, k) => meeting(k + 1));
  const recording = (k) => ({ id: `rec-${k}`, meetingId: `mt-${k * 10}`, scheduledMeetingId: `mt-${k * 10}`, meetingSeriesId: 'series-1', topic: `Standup ${k * 10}`, createTime: iso(T0 + k * 10 * DAY + 20 * 60000), timeRecorded: iso(T0 + k * 10 * DAY), siteUrl: 'acme.webex.com', downloadUrl: 'not-read', playbackUrl: 'not-read', password: 'not-read', format: 'MP4', serviceType: 'MeetingCenter', durationSeconds: 900, sizeBytes: 104857600, shareToMe: false, status: 'available' });
  const recordings = Array.from({ length: 7 }, (_, k) => recording(k + 1));
  const listPage = (req, all, max) => {
    const off = Number(req.query.get('cursor') || 0); const items = all.slice(off, off + max);
    const headers = {};
    if (off + max < all.length) { const u = new URL(`${ORIGIN}${req.path}`); for (const [k, v] of req.query) if (k !== 'cursor') u.searchParams.set(k, v); u.searchParams.set('cursor', String(off + max)); headers.link = `<${u}>; rel="next"`; }
    return { headers, json: { items } };
  };
  const inRange = (all, key, req) => { const from = Date.parse(req.query.get('from')); const to = Date.parse(req.query.get('to')); return all.filter((x) => { const t = Date.parse(x[key]); return t >= from && t < to; }); };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'The request requires a valid access token set in the Authorization request header.', errors: [{ description: 'The request requires a valid access token set in the Authorization request header.' }], trackingId: 'T1' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Requests', trackingId: 'T2' } };
    const p = req.path.replace('/v1', ''); const max = Number(req.query.get('max') || 100);
    if (p === '/people/me') return { json: { id: 'p-1', displayName: 'Person 1', emails: ['p1@example.com'] } };
    if (p === '/rooms') return listPage(req, rooms, Math.min(max, 2));
    if (p === '/teams') return listPage(req, teams, max);
    if (p === '/memberships') return listPage(req, members[req.query.get('roomId')] || [], Math.min(max, 3));
    if (p === '/meetings' && req.query.get('meetingType') === 'meeting') return listPage(req, inRange(meetings, 'start', req), Math.min(max, 20));
    if (p === '/recordings') return listPage(req, inRange(recordings, 'createTime', req), max);
    return { status: 404, json: { message: 'The requested resource could not be found.', trackingId: 'T3' } };
  };
  const advance = () => {
    meetings.push({ ...meeting(76), start: iso(Date.now() - 3600000), end: iso(Date.now() - 3000000), title: 'Retro' });
    recordings.push({ ...recording(8), createTime: iso(Date.now() - 2000000) });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createWebexApi, ORIGIN };
