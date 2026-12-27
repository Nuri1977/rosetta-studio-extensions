'use strict';
// Recorded tl;dv answers for the tests, written by hand in the shape of tl;dv's
// public API documentation (doc.tldv.io); NOT captured from a real workspace.
// Every name in it is made up.
//
// The API key goes in the x-api-key header, on pasta.tldv.io/v1alpha1.
// Meetings answer { page, pages, total, pageSize, results }, take from (a
// time) and page with page and pageSize; a transcript answers
// { id, meetingId, data: [{ speaker, text, startTime, endTime }] } (seconds).
// Errors are { message }; one 429 on the way.

const ORIGIN = 'https://pasta.tldv.io';
const KEY = 'tldv_recorded_key';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createTldvApi = () => {
  let calls = 0;
  const meeting = (k) => ({ id: `m${String(k).padStart(4, '0')}`, name: `Weekly sync ${k}`, happenedAt: iso(T0 + k * 24 * H), duration: 1800 + k, url: `https://tldv.io/app/meetings/m${k}`, organizer: { name: 'Nia Park', email: 'nia@co.example' }, invitees: [{ name: 'Leo Wu', email: 'leo@co.example' }], template: { id: 'meeting', label: 'Meeting' } });
  const meetings = [];
  for (let k = 1; k <= 60; k += 1) meetings.push(meeting(k));
  const transcript = (id) => ({ id: `t-${id}`, meetingId: id, data: [0, 1].map((i) => ({ speaker: i ? 'Leo Wu' : 'Nia Park', text: i ? 'Sounds good.' : 'Shall we start?', startTime: i * 5, endTime: i * 5 + 4 })) });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const t = req.path.match(/^\/v1alpha1\/meetings\/(m\d+)\/transcript$/);
    if (t) return meetings.some((m) => m.id === t[1]) ? { json: transcript(t[1]) } : { status: 404, json: { message: 'Meeting not found' } };
    if (req.path !== '/v1alpha1/meetings') return { status: 404, json: { message: 'Not found' } };
    const from = req.query.get('from');
    const rows = meetings.filter((m) => !from || Date.parse(m.happenedAt) >= Date.parse(from)).sort((a, b) => Date.parse(b.happenedAt) - Date.parse(a.happenedAt));
    const size = Number(req.query.get('pageSize') || 50);
    const page = Number(req.query.get('page') || 1);
    return { json: { page, pages: Math.max(1, Math.ceil(rows.length / size)), total: rows.length, pageSize: size, results: rows.slice((page - 1) * size, page * size) } };
  };
  const advance = () => {
    meetings.push(meeting(61), meeting(62));
  };
  return { key: KEY, handler, advance };
};

module.exports = { createTldvApi, ORIGIN };
