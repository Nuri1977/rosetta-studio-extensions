'use strict';
// Recorded pretix REST API for the tests, written by hand in the shape of
// pretix's API documentation (docs.pretix.eu/dev/api); NOT captured from a
// real organizer. Every name and address in it is made up.
//
// Authorization: Token header. Lists are { count, next, previous, results },
// 50 a page, paged by the next link. Errors are { detail }; one 429.

const ORIGIN = 'https://tickets.example.org';
const TOKEN = 'pretix_recorded';
const HOUR = 3600 * 1000;

const createPretixApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const events = ['conf26', 'meetup'].map((slug, k) => ({ name: { en: `Event ${slug}` }, slug, live: true, testmode: false, currency: 'EUR', date_from: iso(T0 + 100 * HOUR), date_to: null, date_admission: null, is_public: true, presale_start: null, presale_end: null, location: { en: 'Skopje' }, geo_lat: 41.99, geo_lon: 21.43, has_subevents: k === 1, meta_data: {}, timezone: 'Europe/Skopje', item_meta_properties: {}, public_url: `${ORIGIN}/acme/${slug}/` }));
  const position = (id, code) => ({ id, order: code, positionid: 1, item: 1, variation: null, price: '23.00', attendee_name: `Guest ${id}`, attendee_email: null, company: null, city: null, country: 'MK', secret: 'not-read', subevent: null, valid_from: null, valid_until: null, canceled: false, checkins: [], answers: [] });
  const order = (k) => ({ code: `A${String(k).padStart(4, '0')}`, event: k % 3 ? 'conf26' : 'meetup', status: k % 10 ? 'p' : 'n', testmode: k === 5, secret: 'x', email: `buyer${k}@example.com`, phone: null, locale: 'en', sales_channel: 'web', datetime: iso(T0 + k * HOUR), expires: iso(T0 + (k + 48) * HOUR), last_modified: iso(T0 + k * HOUR), cancellation_date: null, total: '46.00', comment: '', require_approval: false, valid_if_pending: false, checkin_attention: false, customer: null, invoice_address: { name: 'Buyer', country: 'MK' }, fees: [], payments: [{ local_id: 1, state: 'confirmed', amount: '46.00', provider: 'stripe' }], refunds: [], positions: [position(k * 10 + 1, `A${String(k).padStart(4, '0')}`), position(k * 10 + 2, `A${String(k).padStart(4, '0')}`)] });
  const orders = Array.from({ length: 60 }, (_, k) => order(k + 1));
  const page = (all, path, req) => {
    const p = Number(req.query.get('page') || 1);
    const rest = new URLSearchParams(req.query); rest.set('page', String(p + 1));
    return { json: { count: all.length, next: p * 50 < all.length ? `${ORIGIN}${path}?${rest}` : null, previous: null, results: all.slice((p - 1) * 50, p * 50) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/v1/organizers/acme/') return { json: { name: 'Acme Events', slug: 'acme', public_url: `${ORIGIN}/acme/` } };
    if (req.path === '/api/v1/organizers/acme/events/') return page(events, req.path, req);
    if (req.path === '/api/v1/organizers/acme/orders/') {
      const since = req.query.get('modified_since');
      let all = since ? orders.filter((o) => o.last_modified >= since.replace('.000Z', 'Z')) : orders;
      if (req.query.get('ordering') === 'last_modified') all = [...all].sort((a, b) => a.last_modified.localeCompare(b.last_modified));
      return page(all, req.path, req);
    }
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => { orders[3] = { ...orders[3], status: 'c', cancellation_date: iso(Date.now()), last_modified: iso(Date.now()) }; orders[3].positions = orders[3].positions.map((p) => ({ ...p, canceled: true })); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createPretixApi, ORIGIN };
