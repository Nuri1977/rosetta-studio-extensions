'use strict';
// Recorded Luma public API for the tests, written by hand in the shape of
// Luma's API reference (docs.luma.com); NOT captured from a real calendar.
// Every name and address in it is made up.
//
// x-luma-api-key header. Lists answer { entries, has_more, next_cursor } and
// take pagination_limit and pagination_cursor; guests also take
// event_api_id. Errors are { message }; one 429.

const ORIGIN = 'https://public-api.luma.com';
const KEY = 'secret-recorded-luma';
const HOUR = 3600 * 1000;

const createLumaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const event = (k) => ({ api_id: `evt-${k}`, event: { api_id: `evt-${k}`, name: `Meetup ${k}`, description: '', start_at: iso(T0 + k * 24 * HOUR), end_at: iso(T0 + k * 24 * HOUR + 2 * HOUR), timezone: 'Europe/Skopje', url: `https://luma.com/m${k}`, visibility: 'public', meeting_url: null, geo_address_json: k % 2 ? null : { city: 'Skopje' }, cover_url: null, created_at: iso(T0) }, tags: [] });
  const events = [0, 1, 2].map(event);
  const guest = (e, k) => ({ api_id: `gst-${e}-${k}`, guest: { api_id: `gst-${e}-${k}`, user_name: `Guest ${k}`, user_email: `guest${k}@example.com`, approval_status: k % 6 ? 'approved' : 'pending_approval', registered_at: iso(T0 + k * HOUR), checked_in_at: k % 3 ? null : iso(T0 + e * 24 * HOUR), event_ticket: { name: 'Standard', amount: k % 2 ? 1500 : 0, currency: 'eur' }, registration_answers: [] } });
  const guests = { 'evt-0': Array.from({ length: 120 }, (_, k) => guest(0, k)), 'evt-1': Array.from({ length: 10 }, (_, k) => guest(1, k)), 'evt-2': [] };
  const people = Array.from({ length: 60 }, (_, k) => ({ api_id: `ppl-${k}`, created_at: iso(T0 + k * HOUR), event_approved_count: k % 4, event_checked_in_count: k % 2, revenue_usd_cents: k * 100, user: { name: `Person ${k}`, email: `p${k}@example.com` }, tags: [] }));
  const tags = [{ api_id: 'tag-1', name: 'speaker', color: 'red', created_at: iso(T0) }];
  const list = (rows, q) => {
    const limit = Math.min(Number(q.get('pagination_limit') || 50), 50);
    const at = q.get('pagination_cursor') ? Number(q.get('pagination_cursor').slice(1)) : 0;
    const more = at + limit < rows.length;
    return { json: { entries: rows.slice(at, at + limit), has_more: more, next_cursor: more ? `c${at + limit}` : null } };
  };
  const handler = (req) => {
    if (req.headers['x-luma-api-key'] !== KEY) return { status: 401, json: { message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Rate limit exceeded' } };
    const q = req.query;
    if (req.path === '/v1/user/get-self') return { json: { user: { api_id: 'usr-1', name: 'Organizer', email: 'org@example.com' } } };
    if (req.path === '/v1/calendar/list-events') return list(events, q);
    if (req.path === '/v1/event/get-guests') return guests[q.get('event_api_id')] ? list(guests[q.get('event_api_id')], q) : { status: 404, json: { message: 'Event not found' } };
    if (req.path === '/v1/calendar/list-people') return list(people, q);
    if (req.path === '/v1/calendar/list-person-tags') return list(tags, q);
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, key: KEY, advance: () => guests['evt-2'].push(guest(2, 0)) };
};

module.exports = { createLumaApi, ORIGIN };
