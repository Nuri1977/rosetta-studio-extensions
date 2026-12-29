'use strict';
// End to end against recorded Carbon Intensity answers
// (tests/recorded/carbon-intensityApi.js, sample data written by hand in the
// shape of the Carbon Intensity API documentation, not captured from the
// real service): check, discover, a first sync of three days of half hours
// into a DuckDB warehouse, then new actual values and a second sync that
// reads the last 24 hours again.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCarbonIntensityApi, ORIGIN, HALF } = require('./recorded/carbon-intensityApi');
const connector = require('../main');

const now = Date.now();
const api = createCarbonIntensityApi(now);
const day = new Date(now - 3 * 86400000).toISOString().slice(0, 10);
const halves = Math.ceil((now - Date.parse(`${day}T00:00:00Z`)) / HALF);

runRecordedApiSuite({
  name: 'Carbon Intensity (GB)',
  type: 'source-carbon-intensity',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { start_date: day, lookback_hours: 24 },
  badConfig: { start_date: '1 May 2024' },
  badMessage: /YYYY-MM-DD/,
  streams: ['national_intensity', 'generation_mix', 'regional_intensity', 'intensity_factors'],
  first: { national_intensity: halves, generation_mix: halves * 9, regional_intensity: halves * 3, intensity_factors: 8 },
  second: { national_intensity: 49, generation_mix: 49 * 9, regional_intensity: 49 * 3, intensity_factors: 8 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.startsWith(`/intensity/${day}T00:00Z/`)), 'asks from the start day, to the minute');
    assert.equal(await n('SELECT count(*) AS n FROM raw.national_intensity'), halves);
    assert.equal(await n('SELECT count(*) AS n FROM raw.national_intensity WHERE actual IS NULL'), 0);
    assert.equal(await n("SELECT count(DISTINCT fuel) AS n FROM raw.generation_mix"), 9);
    const [r] = await warehouse("SELECT dnoregion, shortname FROM raw.regional_intensity WHERE region_id = 13 LIMIT 1");
    assert.deepEqual({ ...r }, { dnoregion: 'UKPN London', shortname: 'London' });
    const [f] = await warehouse("SELECT grams_per_kwh FROM raw.intensity_factors WHERE fuel = 'Coal'");
    assert.equal(f.grams_per_kwh, 937);
  },
});
