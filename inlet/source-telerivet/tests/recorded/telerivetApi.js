'use strict';
// Recorded Telerivet REST API for the tests, written by hand in the shape of
// the Telerivet API documentation (telerivet.com/api/rest); NOT captured from
// a real project. Every name in it is made up.
//
// Basic auth with the API key as user name and an empty password on
// api.telerivet.com/v1. Lists answer { data, truncated, next_marker }, page_size
// at most 500, marker for the next page. Messages take time_created[min] (unix
// seconds) and sort_dir=asc. Times are unix seconds. Errors answer { error }.

const ORIGIN = 'https://api.telerivet.com';
const AUTH = `Basic ${Buffer.from('tr-key-123:').toString('base64')}`;
const T0 = Date.UTC(2026, 4, 1) / 1000;

const createTelerivetApi = () => {
  let calls = 0;
  const msgs = [];
  const add = (k) => msgs.push({ id: `SM${k}`, direction: k % 2 ? 'incoming' : 'outgoing', status: k % 2 ? 'received' : 'delivered', message_type: 'sms', source: k % 2 ? 'phone' : 'api', time_created: T0 + k * 600, time_sent: k % 2 ? null : T0 + k * 600 + 5, time_updated: T0 + k * 600 + 9, from_number: '+16505550001', to_number: '+16505550002', content: `Hello ${k}`, starred: false, simulated: false, label_ids: [], route_id: 'PN1', contact_id: `CT${k % 20}`, phone_id: 'PN1', service_id: null, price: 0.01, price_currency: 'USD', duration: null, error_message: null, vars: { k } });
  for (let k = 0; k < 1100; k += 1) add(k);
  const list = (all, req) => {
    const min = Number(req.query.get('time_created[min]') || 0);
    const rows = all.filter((r) => !r.time_created || r.time_created >= min);
    const size = Math.min(Number(req.query.get('page_size') || 50), 500);
    const from = Number(req.query.get('marker') || 0);
    const data = rows.slice(from, from + size);
    const truncated = from + size < rows.length;
    return { json: { data, truncated, next_marker: truncated ? String(from + size) : null } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: { code: 'invalid_api_key', message: 'Invalid API key' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'rate_limit', message: 'Too many requests' } } };
    const p = req.path.replace('/v1/projects/PJ2a8b', '');
    if (p === '') return { json: { id: 'PJ2a8b', name: 'Clinic Reminders', timezone_id: 'Africa/Nairobi', url_slug: 'clinic' } };
    if (p === '/messages') return list(msgs, req);
    if (p === '/contacts') return list(Array.from({ length: 20 }, (_, k) => ({ id: `CT${k}`, name: `Patient ${k}`, phone_number: `+2547000000${String(k).padStart(2, '0')}`, time_created: T0 - 86400, time_updated: T0, send_blocked: false, conversation_status: 'closed', last_message_time: T0 + 3600, message_count: 55, incoming_message_count: 27, outgoing_message_count: 28, default_route_id: null, group_ids: ['CG1'], vars: { clinic: 'East' } })), req);
    if (p === '/groups') return list([{ id: 'CG1', name: 'East clinic', dynamic: false, num_members: 20, time_created: T0 - 86400, allow_sending: true, vars: {} }, { id: 'CG2', name: 'Opted in', dynamic: true, num_members: 12, time_created: T0 - 86400, allow_sending: true, vars: {} }], req);
    if (p === '/phones') return list([{ id: 'PN1', name: 'Front desk', phone_number: '+16505550001', phone_type: 'android', country: 'KE', send_paused: false, time_created: T0 - 86400 * 30, last_active_time: T0, battery: 88, charging: true, app_version: '3.9.2', vars: {} }], req);
    if (p === '/services') return list([{ id: 'SV1', name: 'Auto reply', active: true, priority: 1, service_type: 'incoming_message_script', contexts: { incoming_message: true }, vars: {} }], req);
    return { status: 404, json: { error: { code: 'not_found', message: 'Not found' } } };
  };
  return { handler, advance: () => { for (let k = 1100; k < 1108; k += 1) add(k); } };
};

module.exports = { createTelerivetApi, ORIGIN, T0 };
