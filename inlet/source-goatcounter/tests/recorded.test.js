'use strict';
// End to end against recorded GoatCounter answers
// (tests/recorded/goatcounterApi.js, sample data written by hand in the shape
// of GoatCounter's API documentation, not captured from a real site): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new day and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGoatcounterApi, ORIGIN } = require('./recorded/goatcounterApi');
const connector = require('../main');

const api = createGoatcounterApi();

runRecordedApiSuite({
  name: 'GoatCounter',
  type: 'source-goatcounter',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ` ${ORIGIN}/ `, token: ' gc_recorded_token ' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /GoatCounter refused the API token \(unknown token\)/,
  streams: ['sites', 'paths', 'daily_totals', 'browsers', 'systems', 'locations'],
  first: { sites: 1, paths: 450, daily_totals: 30, browsers: 2, systems: 1, locations: 2 },
  // Read whole again: today's total and a new country.
  second: { sites: 1, paths: 450, daily_totals: 31, browsers: 2, systems: 1, locations: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v0/paths' && r.query.get('after') === '400'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.paths WHERE event'), 9);
    const [d] = await warehouse("SELECT sum(daily)::INTEGER AS s, max(json_extract(hourly, '$[12]')::INTEGER) AS h FROM raw.daily_totals");
    assert.deepEqual(d, { s: 3442, h: 129 });
  },
});
