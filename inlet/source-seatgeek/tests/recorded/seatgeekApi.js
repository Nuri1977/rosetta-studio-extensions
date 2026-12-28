'use strict';
// Recorded SeatGeek Platform API for the tests, written by hand in the shape
// of the documented API (platform.seatgeek.com: events with performers.slug,
// venue.city, datetime_utc.gte, per_page and page, venues, performers and
// taxonomies, client_id sign-in, meta with total, page and per_page); NOT
// captured from the real service. The events in it are made up.

const ORIGIN = 'https://api.seatgeek.com';
const P = '/2';

const createSeatgeekApi = () => {
  const venue = { id: 80, name: 'Example Arena', slug: 'example-arena', address: '1 Main St', extended_address: 'Chicago, IL 60601', city: 'Chicago', state: 'IL', postal_code: '60601', country: 'US', timezone: 'America/Chicago', capacity: 20000, score: 0.7, location: { lat: 41.88, lon: -87.63 }, url: 'https://seatgeek.com/venues/example-arena/tickets' };
  const ev = (id, day, perf, low) => ({ id, title: `Show ${id}`, short_title: `Show ${id}`, type: 'concert', status: 'normal', datetime_utc: `${day}T01:00:00`, datetime_local: `${day}T19:00:00`, datetime_tbd: false, announce_date: '2026-06-01T00:00:00', visible_until_utc: `${day}T05:00:00`, venue, performers: [{ id: 1, name: 'Sample Band', slug: perf }], stats: { listing_count: 120, lowest_price: low, average_price: low + 40, median_price: low + 30, highest_price: low + 300 }, score: 0.6, popularity: 0.8, url: `https://seatgeek.com/show-${id}/concert/${day}/${id}` });
  const events = [ev(501, '2099-01-10', 'sample-band', 45), ev(502, '2099-01-11', 'sample-band', 50), ev(503, '2099-01-12', 'sample-band', 55), ev(504, '2099-02-01', 'other-band', 30), ev(400, '2001-01-01', 'sample-band', 10)];
  const page = (req, key, list) => {
    const n = Number(req.query.get('page') || 1); const per = Number(req.query.get('per_page') || 10); const size = per;
    return { json: { [key]: list.slice((n - 1) * size, n * size), meta: { total: list.length, page: n, per_page: size, took: 2 } } };
  };
  const handler = (req) => {
    if (req.query.get('client_id') !== 'test-client') return { status: 403, json: { status: 403, error: 'Forbidden', message: 'Invalid client_id' } };
    const op = req.path.slice(P.length);
    if (op === '/taxonomies') return { json: { taxonomies: [{ id: 1000000, name: 'sports', parent_id: null, rank: 0 }, { id: 2000000, name: 'concert', parent_id: null, rank: 1 }], meta: { total: 2, page: 1, per_page: 2 } } };
    if (op === '/events') {
      const slug = req.query.get('performers.slug'); const city = req.query.get('venue.city'); const gte = req.query.get('datetime_utc.gte') || '';
      return page(req, 'events', events.filter((e) => (!slug || e.performers.some((p) => p.slug === slug)) && (!city || e.venue.city === city) && e.datetime_utc >= gte));
    }
    if (op === '/venues') return page(req, 'venues', [venue].filter((v) => !req.query.get('city') || v.city === req.query.get('city')));
    if (op === '/performers') return { json: { performers: [{ id: 1, name: 'Sample Band', slug: 'sample-band', type: 'band', score: 0.5, popularity: 0.6, has_upcoming_events: true, num_upcoming_events: 3, genres: [{ id: 3, name: 'Rock', slug: 'rock' }], url: 'https://seatgeek.com/sample-band-tickets' }].filter((p) => p.slug === req.query.get('slug')), meta: { total: 1, page: 1, per_page: 10 } } };
    return { status: 404, json: { status: 404, message: 'Not found' } };
  };
  return { handler, advance: () => { events[0].stats.lowest_price = 60; } };
};

module.exports = { createSeatgeekApi, ORIGIN };
