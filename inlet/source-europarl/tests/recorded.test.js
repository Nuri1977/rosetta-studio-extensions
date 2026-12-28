'use strict';
// End to end against recorded European Parliament Open Data answers
// (tests/recorded/europarlApi.js, sample data written by hand in the shape
// of the Open Data API v2 documentation, not captured from the real
// service): check, discover, a first sync of 120 current members and the
// meetings and plenary documents of two years, in pages of 50, into a
// DuckDB warehouse, then four more meetings and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEuroparlApi, ORIGIN } = require('./recorded/europarlApi');
const connector = require('../main');

const api = createEuroparlApi();

runRecordedApiSuite({
  name: 'European Parliament Open Data',
  type: 'source-europarl',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { years: '2025, 2026' },
  badConfig: { years: '1999' },
  badMessage: /Invalid year: 1999/,
  streams: ['meps', 'meetings', 'plenary_documents'],
  first: { meps: 120, meetings: 108, plenary_documents: 95 },
  second: { meps: 120, meetings: 112, plenary_documents: 95 },
  after: async ({ warehouse, requests }) => {
    assert.equal(requests.filter((r) => r.path === '/api/v2/meps/show-current').length, 6, 'pages members by 50');
    const [m] = await warehouse("SELECT count(*)::INT AS n, count(*) FILTER (WHERE country = 'FR')::INT AS fr FROM raw.meps");
    assert.deepEqual({ ...m }, { n: 120, fr: 60 });
    const [t] = await warehouse("SELECT label, strftime(start_time AT TIME ZONE 'UTC', '%H:%M') AS h FROM raw.meetings WHERE activity_id = 'MTG-PL-2026-01-01-0'");
    assert.deepEqual({ ...t }, { label: 'Plenary sitting 2026-01-01', h: '08:00' });
    const [d] = await warehouse("SELECT title FROM raw.plenary_documents WHERE identifier = 'A-10-2026-0001'");
    assert.equal(d.title, 'Rapport 0');
  },
});
