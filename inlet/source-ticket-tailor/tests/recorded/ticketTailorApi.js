'use strict';
// Recorded Ticket Tailor API for the tests, written by hand in the shape of
// Ticket Tailor's API reference (developers.tickettailor.com); NOT captured
// from a real box office. Every name and address in it is made up.
//
// The key is the basic auth user name, with an empty password. Lists answer
// { data, links: { next, previous } } and take limit (100 at most) and
// starting_after. Times are Unix seconds. Errors are { status, error_code,
// message }; one 429.

const ORIGIN = 'https://api.tickettailor.com';
const AUTH = `Basic ${Buffer.from('sk_recorded_key:').toString('base64')}`;
const HOUR = 3600;

const createTicketTailorApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 60 * 24 * HOUR;
  const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', '+00:00');
  const series = [{ object: 'event_series', id: 'es_1', name: 'Jazz nights', status: 'published', currency: 'gbp', timezone: 'Europe/London', total_issued_tickets: 240, url: 'https://www.tickettailor.com/events/example/1' }];
  const events = Array.from({ length: 6 }, (_, k) => ({ object: 'event', id: `ev_${k}`, event_series_id: 'es_1', name: 'Jazz nights', status: 'published', currency: 'gbp', timezone: 'Europe/London', start: { iso: iso(T0 + k * 168 * HOUR), unix: T0 + k * 168 * HOUR }, end: { iso: iso(T0 + k * 168 * HOUR + 3 * HOUR), unix: 0 }, total_issued_tickets: 40, tickets_available: 'true', url: '', created_at: T0 }));
  const order = (k) => ({ object: 'order', id: `or_${String(5000 - k).padStart(5, '0')}`, status: k % 20 ? 'completed' : 'cancelled', event_summary: { id: `ev_${k % 6}`, event_series_id: 'es_1', name: 'Jazz nights' }, buyer_details: { email: `fan${k}@example.co.uk`, name: `Fan ${k}`, first_name: 'Fan', last_name: String(k) }, currency: { code: 'gbp', base_multiplier: 100 }, subtotal: 2000, total: 2150, total_paid: k % 20 ? 2150 : 0, refund_amount: k % 20 ? 0 : 2150, payment_method: { type: 'stripe' }, line_items: [{ type: 'ticket', quantity: 2, value: 1000 }], created_at: T0 + k * HOUR });
  const orders = Array.from({ length: 230 }, (_, k) => order(k));
  const tickets = orders.slice(0, 120).map((o, k) => ({ object: 'issued_ticket', id: `it_${k}`, order_id: o.id, event_id: o.event_summary.id, event_series_id: 'es_1', ticket_type_id: 'tt_1', status: 'valid', barcode: `BC${100000 + k}`, full_name: o.buyer_details.name, email: o.buyer_details.email, checked_in: k % 3 ? 'false' : 'true', created_at: o.created_at, updated_at: o.created_at }));
  const list = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 100), 100);
    const after = q.get('starting_after');
    const from = after ? rows.findIndex((r) => r.id === after) + 1 : 0;
    const data = rows.slice(from, from + limit);
    const more = from + limit < rows.length;
    return { json: { data, links: { next: more ? `/v1${q.path}?starting_after=${data[data.length - 1].id}` : null, previous: null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { status: 401, error_code: 'UNAUTHORIZED', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { status: 429, error_code: 'TOO_MANY_REQUESTS', message: 'Rate limit reached' } };
    if (req.path === '/v1/overview') return { json: { box_office_name: 'Example Jazz Club', currency: { code: 'gbp' }, timezone: 'Europe/London' } };
    const routes = { '/v1/event_series': series, '/v1/events': events, '/v1/orders': orders, '/v1/issued_tickets': tickets };
    if (routes[req.path]) return list(routes[req.path], Object.assign(req.query, { path: req.path.slice(3) }));
    return { status: 404, json: { status: 404, error_code: 'NOT_FOUND', message: 'Not found' } };
  };
  return { handler, advance: () => orders.push(order(230)) };
};

module.exports = { createTicketTailorApi, ORIGIN };
