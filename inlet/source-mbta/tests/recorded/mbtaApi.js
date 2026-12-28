'use strict';
// Recorded MBTA V3 API for the tests, written by hand in the shape of its
// documentation (api-v3.mbta.com/docs/swagger); NOT captured from the real
// API. The routes, stops and alerts in it are made up.
//
// The key is optional (api_key in the query or x-api-key). Answers follow
// JSON:API: { data: [{ type, id, attributes, relationships }], links }, with
// page[limit] and page[offset] for paging. A bad filter is HTTP 400 and a
// bad key HTTP 403, each { errors: [{ status, code, detail }] }.

const ORIGIN = 'https://api-v3.mbta.com';

const createMbtaApi = () => {
  let stops = 7;
  let calls = 0;
  const page = (q, all, path) => {
    const limit = Number(q.get('page[limit]') || all.length); const offset = Number(q.get('page[offset]') || 0);
    const data = all.slice(offset, offset + limit);
    return { json: { data, links: offset + limit < all.length ? { next: `${ORIGIN}${path}?page[offset]=${offset + limit}&page[limit]=${limit}` } : {}, jsonapi: { version: '1.0' } } };
  };
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (calls === 4) return { status: 429, json: { errors: [{ status: '429', code: 'rate_limited', detail: 'You have exceeded your allowed usage rate.' }] } };
    if (q.get('api_key') === 'bad') return { status: 403, json: { errors: [{ status: '403', code: 'forbidden' }] } };
    const types = (q.get('filter[type]') || q.get('filter[route_type]') || '').split(',');
    if (types.some((t) => !/^[0-4]$/.test(t))) return { status: 400, json: { errors: [{ status: '400', code: 'bad_request', source: { parameter: 'filter[type]' }, detail: 'Invalid route type' }] } };
    if (req.path === '/routes') return page(q, [['Red', 1, 'Red Line', 'DA291C'], ['Green-B', 0, 'Green Line B', '00843D']].filter((r) => types.includes(String(r[1]))).map(([id, type, name, color], i) => ({ type: 'route', id, attributes: { long_name: name, short_name: id === 'Red' ? '' : 'B', description: type ? 'Rapid Transit' : 'Light Rail', type, color, text_color: 'FFFFFF', sort_order: 10010 + i, fare_class: type ? 'Rapid Transit' : 'Light Rail', direction_names: ['South', 'North'], direction_destinations: ['Ashmont/Braintree', 'Alewife'] }, relationships: { line: { data: { type: 'line', id: `line-${id.split('-')[0]}` } } } })), '/routes');
    if (req.path === '/stops') return page(q, Array.from({ length: stops }, (_, k) => ({ type: 'stop', id: k ? `700${k}` : 'place-pktrm', attributes: { name: 'Park Street', description: k ? `Park Street - Platform ${k}` : null, latitude: 42.35639, longitude: -71.0624, location_type: k ? 0 : 1, platform_code: null, platform_name: k ? `Track ${k}` : null, municipality: 'Boston', address: k ? null : 'Park St and Tremont St, Boston, MA 02108', on_street: null, at_street: null, wheelchair_boarding: 1, vehicle_type: k ? 1 : null }, relationships: { parent_station: { data: k ? { type: 'stop', id: 'place-pktrm' } : null }, zone: { data: null } } })), '/stops');
    if (req.path === '/alerts') return page(q, [{ type: 'alert', id: '600001', attributes: { header: 'Red Line delays of about 10 minutes', short_header: 'Red Line delays', description: null, effect: 'DELAY', cause: 'SIGNAL_PROBLEM', severity: 5, lifecycle: 'NEW', service_effect: 'Red Line delay', timeframe: null, url: null, created_at: '2026-12-28T07:10:00-05:00', updated_at: '2026-12-28T07:40:00-05:00', active_period: [{ start: '2026-12-28T07:10:00-05:00', end: null }], informed_entity: [{ route: 'Red', route_type: 1, activities: ['BOARD', 'EXIT', 'RIDE'] }] }, relationships: {} }], '/alerts');
    return { status: 404, json: { errors: [{ status: '404', code: 'not_found' }] } };
  };
  return { handler, advance: () => { stops = 9; } };
};

module.exports = { createMbtaApi, ORIGIN };
