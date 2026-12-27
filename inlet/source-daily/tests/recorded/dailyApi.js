'use strict';
// Recorded Daily REST API for the tests, written by hand in the shape of
// Daily's REST API reference (docs.daily.co, rooms, recordings and meetings);
// NOT captured from a real domain. Every room and meeting in it is made up.
//
// Bearer API key. Lists answer { total_count, data }, newest first, paged
// with limit and starting_after (the id of the last item read); meetings
// also take timeframe_start in Unix seconds.

const ORIGIN = 'https://api.daily.co';
const KEY = 'dailyRecordedKey01';

const createDailyApi = () => {
  let calls = 0;
  const rooms = [
    { id: 'room-0001', name: 'standup', api_created: true, privacy: 'private', url: 'https://acme.daily.co/standup', created_at: '2026-11-02T09:00:00.000Z', config: { start_video_off: true } },
    { id: 'room-0002', name: 'sales-demo', api_created: false, privacy: 'public', url: 'https://acme.daily.co/sales-demo', created_at: '2026-11-10T12:30:00.000Z', config: {} },
    { id: 'room-0003', name: 'all-hands', api_created: true, privacy: 'private', url: 'https://acme.daily.co/all-hands', created_at: '2026-12-01T08:00:00.000Z', config: { max_participants: 200 } },
  ];
  const recordings = [
    { id: 'rec-0001', room_name: 'standup', start_ts: 1797757200, status: 'finished', max_participants: 3, duration: 900, share_token: 'Tiv01', s3key: 'acme/standup/1797757200', mtgSessionId: 'mtg-0001', storage_provider: 'aws' },
    { id: 'rec-0002', room_name: 'all-hands', start_ts: 1797843600, status: 'finished', max_participants: 42, duration: 2700, share_token: 'Tiv02', s3key: 'acme/all-hands/1797843600', mtgSessionId: 'mtg-0002', storage_provider: 'aws' },
  ];
  const meeting = (n, room, start, people) => ({ id: `mtg-${String(n).padStart(4, '0')}`, room, start_time: start, duration: 600 + n, ongoing: false, max_participants: people.length, participants: people.map((p, i) => ({ user_id: null, participant_id: `${room}-p${n}-${i}`, user_name: p, join_time: start + i * 5, duration: 580 })) });
  const meetings = [meeting(1, 'standup', 1797757200, ['Ana', 'Ben', 'Cleo']), meeting(2, 'all-hands', 1797843600, ['Ana', 'Dev']), meeting(3, 'sales-demo', 1797930000, [])];
  const list = (items, req, by) => {
    const sorted = items.slice().sort((a, b) => (b[by] > a[by] ? 1 : -1));
    const limit = Math.min(Number(req.query.get('limit') || 100), 2);
    let rest = sorted;
    const after = req.query.get('starting_after');
    if (after) rest = sorted.slice(sorted.findIndex((x) => x.id === after) + 1);
    return { json: { total_count: sorted.length, data: rest.slice(0, limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'authentication-error', info: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'rate-limit-error' } };
    if (req.path === '/v1/' || req.path === '/v1') return { json: { domain_name: 'acme', domain_id: 'dom-1', config: {} } };
    if (req.path === '/v1/rooms') return list(rooms, req, 'created_at');
    if (req.path === '/v1/recordings') return list(recordings, req, 'start_ts');
    if (req.path === '/v1/meetings') {
      const from = Number(req.query.get('timeframe_start') || 0);
      return list(meetings.filter((m) => m.start_time >= from), req, 'start_time');
    }
    return { status: 404, json: { error: 'not-found', info: 'not found' } };
  };
  const advance = () => {
    meetings.push(meeting(4, 'standup', 1798016400, ['Ana', 'Ben']));
    rooms.push({ id: 'room-0004', name: 'retro', api_created: true, privacy: 'private', url: 'https://acme.daily.co/retro', created_at: '2026-12-23T10:00:00.000Z', config: {} });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createDailyApi, ORIGIN };
