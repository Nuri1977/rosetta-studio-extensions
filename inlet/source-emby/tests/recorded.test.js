'use strict';
// End to end against recorded Emby answers (tests/recorded/embyApi.js, sample
// data written by hand in the shape of Emby's API documentation, not captured
// from a real server): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one busy answer on the way), then a new item and
// activity entry, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEmbyApi, ORIGIN } = require('./recorded/embyApi');
const connector = require('../main');

const api = createEmbyApi();

runRecordedApiSuite({
  name: 'Emby',
  type: 'source-emby',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /Emby refused the API key/,
  streams: ['users', 'libraries', 'items', 'activity_log', 'sessions', 'devices'],
  first: { users: 1, libraries: 1, items: 101, activity_log: 101, sessions: 1, devices: 1 },
  // The activity log reads newest first and stops at the saved date; the rest is read whole.
  second: { users: 1, libraries: 1, items: 102, activity_log: 2, sessions: 1, devices: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/Items' && r.query.get('StartIndex') === '100' && r.query.get('Recursive') === 'true'));
    const [i] = await warehouse("SELECT name, type, production_year::INTEGER AS y, run_time_ticks, provider_ids->>'$.Tmdb' AS tmdb FROM raw.items WHERE id = 'i1'");
    assert.deepEqual(i, { name: 'Movie 1', type: 'Movie', y: 2001, run_time_ticks: 72000000000, tmdb: '1001' });
    const [u] = await warehouse('SELECT is_administrator, is_disabled FROM raw.users');
    assert.deepEqual(u, { is_administrator: true, is_disabled: false });
    const [a] = await warehouse('SELECT COUNT(*)::INTEGER AS n, MAX(id)::INTEGER AS last FROM raw.activity_log');
    assert.deepEqual(a, { n: 102, last: 102 });
  },
});
