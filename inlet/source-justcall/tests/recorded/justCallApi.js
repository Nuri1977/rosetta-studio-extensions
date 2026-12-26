'use strict';
// Recorded JustCall API (v2.1) for the tests, written by hand in the shape of
// JustCall's API reference (developer.justcall.io); NOT captured from a real
// account. Every name and number in it is made up.
//
// "Authorization: <api_key>:<api_secret>" on https://api.justcall.io/v2.1.
// Lists take page (from 0) and per_page (up to 100) and answer { status,
// count, next_page_link, data }. Calls take from_datetime, sort and order;
// call_date and call_time are UTC. Errors are { status: 'error', message };
// one 429.

const ORIGIN = 'https://api.justcall.io';
const KEY = 'recordedkey';
const SECRET = 'recordedsecret';

const createJustCallApi = () => {
  let calls = 0;
  const lists = {
    calls: [],
    users: [{ id: 501, name: 'Mia Ross', email: 'mia@example.com', role: 'agent', available: true, timezone: 'Europe/Skopje', created_at: '2026-01-02 10:00:00' }, { id: 502, name: 'Leo Park', email: 'leo@example.com', role: 'admin', available: false, timezone: 'UTC', created_at: '2026-01-02 11:00:00' }],
    'phone-numbers': [{ id: 77, justcall_number: '+15550109999', friendly_number: '(555) 010-9999', number_type: 'local', country: 'US', capabilities: { sms: true, voice: true }, assigned_to: [501] }],
  };
  const t = (k) => `${String(8 + Math.floor(k / 60) % 12).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00`;
  const add = (k, day = '2026-01-05') => lists.calls.push({ id: 90000 + k, call_sid: `CA${k}`, contact_number: `+1555011${String(k).padStart(4, '0')}`, contact_name: k % 3 ? `Caller ${k}` : '', justcall_number: '+15550109999', justcall_line_name: 'Support', agent_id: k % 2 ? 501 : 502, agent_name: k % 2 ? 'Mia Ross' : 'Leo Park', agent_email: k % 2 ? 'mia@example.com' : 'leo@example.com', call_date: day, call_time: t(k), call_user_date: day, call_user_time: t(k), call_info: { direction: k % 4 ? 'Incoming' : 'Outgoing', type: k % 7 ? 'answered' : 'missed', disposition: '', missed_call_reason: k % 7 ? '' : 'No answer' }, call_duration: { total_duration: k % 7 ? 60 + k : 0, conversation_time: k % 7 ? 50 : 0 } });
  for (let k = 0; k < 230; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `${KEY}:${SECRET}`) return { status: 401, json: { status: 'error', message: 'Invalid API key or secret' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 'error', message: 'Rate limit exceeded' } };
    const name = req.path.replace('/v2.1/', '');
    let list = lists[name];
    if (!list) return { status: 404, json: { status: 'error', message: 'Not found' } };
    const from = req.query.get('from_datetime');
    if (name === 'calls' && from) list = list.filter((c) => c.call_date >= from.slice(0, 10));
    const size = Number(req.query.get('per_page') || 20);
    const p = Number(req.query.get('page') || 0);
    const data = list.slice(p * size, (p + 1) * size);
    const q = new URLSearchParams(req.query); q.set('page', String(p + 1));
    return { json: { status: 'success', count: data.length, next_page_link: (p + 1) * size < list.length ? `${ORIGIN}${req.path}?${q}` : null, data } };
  };
  return { key: KEY, secret: SECRET, handler, advance: () => add(230, '2026-01-09') };
};

module.exports = { createJustCallApi, ORIGIN };
