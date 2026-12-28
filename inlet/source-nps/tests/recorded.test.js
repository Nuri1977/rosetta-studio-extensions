'use strict';
// End to end against recorded National Park Service answers
// (tests/recorded/npsApi.js, sample data written by hand in the shape of the
// NPS API v1 documentation, not captured from the real API): check, discover,
// a first sync of every stream into a DuckDB warehouse (with one rate limit
// answer on the way), then a new alert and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNpsApi, ORIGIN, KEY } = require('./recorded/npsApi');
const connector = require('../main');

const api = createNpsApi();

runRecordedApiSuite({
  name: 'National Park Service',
  type: 'source-nps',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, park_codes: 'YELL, yose' },
  badConfig: { api_key: 'wrong' },
  badMessage: /The NPS API refused the key/,
  streams: ['parks', 'alerts', 'campgrounds', 'visitor_centers', 'news_releases', 'activities'],
  first: { parks: 2, alerts: 1, campgrounds: 1, visitor_centers: 1, news_releases: 1, activities: 3 },
  second: { parks: 2, alerts: 2, campgrounds: 1, visitor_centers: 1, news_releases: 1, activities: 3 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/parks' && r.query.get('parkCode') === 'yell,yose'), 'asks for the chosen parks');
    const [p] = await warehouse("SELECT full_name, latitude, activities::VARCHAR AS a FROM raw.parks WHERE park_code = 'yell'");
    assert.deepEqual({ ...p }, { full_name: 'Yellowstone National Park', latitude: 44.59824417, a: '["Hiking","Camping"]' });
    const [a] = await warehouse("SELECT last_indexed_date::VARCHAR AS t FROM raw.alerts WHERE id = 'AL2'");
    assert.deepEqual({ ...a }, { t: '2026-12-24 08:00:00+00' });
    const [c] = await warehouse("SELECT sites_reservable, total_sites FROM raw.campgrounds");
    assert.deepEqual({ ...c }, { sites_reservable: 278n, total_sites: 278n });
  },
});
