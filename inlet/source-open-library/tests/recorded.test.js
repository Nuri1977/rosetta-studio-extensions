'use strict';
// End to end against recorded Open Library answers
// (tests/recorded/openLibraryApi.js, sample data written by hand in the shape
// of the Open Library API documentation, not captured from the real API):
// check, discover, a first sync of every stream into a DuckDB warehouse, then
// two new days of catalog changes and a second sync that starts from the
// saved change time. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenLibraryApi, ORIGIN } = require('./recorded/openLibraryApi');
const connector = require('../main');

const api = createOpenLibraryApi();

runRecordedApiSuite({
  name: 'Open Library',
  type: 'source-open-library',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { search_query: ' dune ', subjects: 'Science Fiction, fantasy', start_date: '2026-12-20' },
  badConfig: null,
  streams: ['search_works', 'subject_works', 'trending_daily', 'recent_changes'],
  first: { search_works: 3, subject_works: 3, trending_daily: 2, recent_changes: 6 },
  second: { search_works: 3, subject_works: 3, trending_daily: 2, recent_changes: 5 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/recentchanges/2026/12/22.json'), 'goes on from the saved day');
    assert.ok(requests.every((r) => r.headers['user-agent'].startsWith('RosettaInlet/')), 'names itself');
    const [c] = await warehouse('SELECT count(*)::INT AS n, max(timestamp)::VARCHAR AS t FROM raw.recent_changes');
    assert.deepEqual({ ...c }, { n: 10, t: '2026-12-24 15:00:00.123+00' });
    const [w] = await warehouse("SELECT title, authors::VARCHAR AS a FROM raw.subject_works WHERE subject_name = 'fantasy'");
    assert.deepEqual({ ...w }, { title: 'A Wizard of Earthsea', a: '["Ursula K. Le Guin"]' });
  },
});
