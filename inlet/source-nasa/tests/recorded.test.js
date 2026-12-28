'use strict';
// End to end against recorded NASA answers (tests/recorded/nasaApi.js, sample
// data written by hand in the shape of the api.nasa.gov documentation, not
// captured from the real API): check, discover, a first sync of every stream in
// date windows into a DuckDB warehouse (with one rate limit answer on the way),
// then new days and a second sync that starts from the saved dates.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNasaApi, ORIGIN, KEY } = require('./recorded/nasaApi');
const connector = require('../main');

const api = createNasaApi();

runRecordedApiSuite({
  name: 'NASA',
  type: 'source-nasa',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} `, start_date: '2026-12-08' },
  badConfig: { api_key: 'wrong' },
  badMessage: /NASA refused the API key/,
  streams: ['apod', 'neo_close_approaches', 'solar_flares', 'coronal_mass_ejections', 'geomagnetic_storms'],
  first: { apod: 3, neo_close_approaches: 3, solar_flares: 1, coronal_mass_ejections: 1, geomagnetic_storms: 1 },
  second: { apod: 2, neo_close_approaches: 2, solar_flares: 2, coronal_mass_ejections: 1, geomagnetic_storms: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.every((r) => r.path !== '/neo/rest/v1/feed' || (Date.parse(r.query.get('end_date')) - Date.parse(r.query.get('start_date'))) / 86400000 <= 7), 'asks the feed for 7 days at most');
    const [n] = await warehouse("SELECT count(*)::INT AS n, count(*) FILTER (WHERE is_potentially_hazardous)::INT AS h, max(miss_distance_km) AS m FROM raw.neo_close_approaches");
    assert.deepEqual({ ...n }, { n: 4, h: 1, m: 7000000 });
    const [a] = await warehouse("SELECT copyright, media_type FROM raw.apod WHERE date = '2026-12-10'");
    assert.deepEqual({ ...a }, { copyright: 'Jane Doe', media_type: 'image' });
    const [f] = await warehouse("SELECT count(*)::INT AS n, max(begin_time)::VARCHAR AS t FROM raw.solar_flares");
    assert.deepEqual({ ...f }, { n: 2, t: '2026-12-21 10:00:00+00' });
  },
});
