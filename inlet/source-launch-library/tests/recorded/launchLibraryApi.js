'use strict';
// Recorded Launch Library 2 API for the tests, written by hand in the shape of
// its documentation (ll.thespacedevs.com/2.2.0/swagger); NOT captured from the
// real API. Every launch, agency, astronaut and pad in it is made up.
//
// Lists answer { count, next, previous, results } with limit and offset;
// next is a full address or null. launch/ takes last_updated__gte and
// ordering. A refused token is HTTP 401 { detail }.

const ORIGIN = 'https://ll.thespacedevs.com';

const launch = (n, updated) => ({ id: `00000000-0000-4000-8000-00000000000${n}`, url: `${ORIGIN}/2.2.0/launch/${n}/`, slug: `demo-${n}`, name: `Demo Rocket | Mission ${n}`, status: { id: 3, name: 'Launch Successful', abbrev: 'Success' }, last_updated: updated, net: `2026-12-${String(n + 10).padStart(2, '0')}T14:00:00Z`, window_start: `2026-12-${String(n + 10).padStart(2, '0')}T14:00:00Z`, window_end: `2026-12-${String(n + 10).padStart(2, '0')}T16:00:00Z`, probability: n === 1 ? 90 : null, holdreason: '', failreason: '',
  launch_service_provider: { id: 7, url: `${ORIGIN}/2.2.0/agencies/7/`, name: 'Demo Space', type: 'Commercial' }, rocket: { id: 50 + n, configuration: { id: 20, name: 'Demo Rocket', family: 'Demo', full_name: 'Demo Rocket Block 2', variant: 'Block 2' } },
  mission: { id: 100 + n, name: `Mission ${n}`, description: 'A made-up mission.', type: 'Communications', orbit: { id: 8, name: 'Low Earth Orbit', abbrev: 'LEO' } },
  pad: { id: 80, name: 'Pad 1', location: { id: 12, name: 'Demo Coast, Nowhere', country_code: 'XXX' } }, webcast_live: false, image: null });

const createLaunchLibraryApi = () => {
  let launches = [launch(1, '2026-12-11T18:00:00Z'), launch(2, '2026-12-12T18:00:00Z'), launch(3, '2026-12-15T09:00:00Z')];
  const lists = {
    '/2.2.0/agencies/': [7, 8].map((id) => ({ id, url: `${ORIGIN}/2.2.0/agencies/${id}/`, name: `Agency ${id}`, abbrev: `A${id}`, type: 'Government', country_code: 'XXX', featured: id === 7, founding_year: '1990', administrator: 'Jo Doe', description: 'A made-up agency.', total_launch_count: 10, successful_launches: 9, failed_launches: 1, pending_launches: 2, info_url: null, wiki_url: null })),
    '/2.2.0/astronaut/': [1, 2, 3].map((id) => ({ id, url: `${ORIGIN}/2.2.0/astronaut/${id}/`, name: `Astronaut ${id}`, status: { id: 1, name: 'Active' }, type: { id: 2, name: 'Government' }, agency: { id: 7, name: 'Agency 7' }, nationality: 'Nowherian', date_of_birth: '1980-01-0' + id, date_of_death: null, in_space: id === 1, time_in_space: 'P120DT3H', eva_time: 'PT6H', flights_count: id, landings_count: id, spacewalks_count: 1, first_flight: '2020-05-01T00:00:00Z', last_flight: '2025-05-01T00:00:00Z', bio: 'Made up.', last_updated: '2026-01-01T00:00:00Z' })),
    '/2.2.0/pad/': [{ id: 80, url: `${ORIGIN}/2.2.0/pad/80/`, name: 'Pad 1', location: { id: 12, name: 'Demo Coast, Nowhere', country_code: 'XXX' }, latitude: '28.5', longitude: '-80.6', total_launch_count: 40, orbital_launch_attempt_count: 38, map_url: null, wiki_url: null }],
  };
  const page = (req, all) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 2); const offset = Number(req.query.get('offset') || 0);
    const q = new URLSearchParams(req.query); q.set('limit', String(limit)); q.set('offset', String(offset + limit));
    return { json: { count: all.length, next: offset + limit < all.length ? `${ORIGIN}${req.path}?${q}` : null, previous: null, results: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization === 'Token bad') return { status: 401, json: { detail: 'Invalid token.' } };
    if (req.path === '/2.2.0/launch/') {
      const since = req.query.get('last_updated__gte');
      return page(req, launches.filter((l) => !since || Date.parse(l.last_updated) >= Date.parse(since)).sort((a, b) => a.last_updated.localeCompare(b.last_updated)));
    }
    return lists[req.path] ? page(req, lists[req.path]) : { status: 404, json: { detail: 'Not found.' } };
  };
  return { handler, advance: () => { launches = [...launches.slice(0, 2), { ...launches[2], last_updated: '2026-12-26T10:00:00Z', status: { id: 4, name: 'Launch Failure', abbrev: 'Failure' } }, launch(4, '2026-12-27T08:00:00Z')]; } };
};

module.exports = { createLaunchLibraryApi, ORIGIN };
