'use strict';
// End to end against recorded Ploi answers (tests/recorded/ploiApi.js, sample
// data written by hand in the shape of Ploi's API documentation, not captured
// from a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new site
// and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPloiApi, ORIGIN } = require('./recorded/ploiApi');
const connector = require('../main');

const api = createPloiApi();

runRecordedApiSuite({
  name: 'Ploi',
  type: 'source-ploi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Ploi refused the API token \(Unauthenticated\.\)/,
  streams: ['servers', 'sites', 'databases'],
  first: { servers: 52, sites: 4, databases: 1 },
  // No incremental reads: every stream is read whole again, with the new site.
  second: { servers: 52, sites: 5, databases: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/servers' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/api/servers/52/sites'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.sites'), 5);
    const [s] = await warehouse('SELECT server_id::INT AS s, disk_usage_bytes::INT AS b, project_type AS p FROM raw.sites WHERE id = 3');
    assert.deepEqual({ ...s }, { s: 2, b: 3145728, p: 'laravel' });
    const [d] = await warehouse('SELECT server_id::INT AS s, name FROM raw.databases WHERE id = 7');
    assert.deepEqual({ ...d }, { s: 1, name: 'app1' });
  },
});
