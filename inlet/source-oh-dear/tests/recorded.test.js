'use strict';
// End to end against recorded Oh Dear answers (tests/recorded/ohDearApi.js,
// sample data written by hand in the shape of Oh Dear's API reference, not
// captured from a real team): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// site and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOhDearApi, ORIGIN } = require('./recorded/ohDearApi');
const connector = require('../main');

const api = createOhDearApi();

runRecordedApiSuite({
  name: 'Oh Dear',
  type: 'source-oh-dear',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ' od_recorded_token ' },
  badConfig: { api_token: 'od_wrong' },
  badMessage: /Oh Dear refused the API token \(Unauthenticated\.\)/,
  streams: ['sites', 'checks', 'broken_links', 'status_pages'],
  first: { sites: 60, checks: 240, broken_links: 2, status_pages: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { sites: 61, checks: 244, broken_links: 2, status_pages: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/sites' && r.query.get('page[number]') === '2'));
    assert.ok(!requests.some((r) => r.path === '/api/sites' && r.query.get('page[number]') === '3'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.sites'), 61);
    const [c] = await warehouse("SELECT site_id::INTEGER AS s, latest_run_result AS r FROM raw.checks WHERE id = 1100");
    assert.deepEqual({ ...c }, { s: 110, r: 'failed' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.checks WHERE NOT enabled'), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.broken_links WHERE site_id = 100 AND status_code = 404'), 1);
  },
});
