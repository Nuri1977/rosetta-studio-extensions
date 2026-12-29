'use strict';
// End to end against recorded Nager.Date answers
// (tests/recorded/nager-dateApi.js, sample data written by hand in the shape
// of the Nager.Date API v3 documentation, not captured from the real
// service): check, discover, a first sync of two countries over three years
// into a DuckDB warehouse, then a new holiday and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNagerDateApi, ORIGIN } = require('./recorded/nager-dateApi');
const connector = require('../main');

const api = createNagerDateApi();
const year = new Date().getUTCFullYear();

runRecordedApiSuite({
  name: 'Nager.Date',
  type: 'source-nager-date',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { countries: 'mk, DE', years_ahead: 1 },
  badConfig: { countries: 'Macedonia' },
  badMessage: /two-letter codes/,
  streams: ['public_holidays', 'long_weekends', 'countries', 'available_countries'],
  first: { public_holidays: 54, long_weekends: 15, countries: 2, available_countries: 3 },
  second: { public_holidays: 57, long_weekends: 15, countries: 2, available_countries: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === `/api/v3/PublicHolidays/${year + 1}/DE`), 'reads next year');
    assert.ok(requests.some((r) => r.path === `/api/v3/LongWeekend/${year - 1}/MK`), 'reads last year');
    assert.equal(await n("SELECT count(*) AS n FROM raw.public_holidays WHERE name = 'Sample New Day'"), 3);
    const [h] = await warehouse(`SELECT local_name, global, types, year FROM raw.public_holidays WHERE country_code = 'DE' AND name = 'Sample Day 4' AND year = ${year}`);
    assert.deepEqual({ ...h, types: JSON.parse(h.types) }, { local_name: 'Празник 4', global: true, types: ['Public', 'Bank'], year: BigInt(year) });
    const [w] = await warehouse(`SELECT need_bridge_day, country_code FROM raw.long_weekends WHERE start_date = DATE '${year}-06-03' AND country_code = 'MK'`);
    assert.equal(w.need_bridge_day, true);
  },
});
