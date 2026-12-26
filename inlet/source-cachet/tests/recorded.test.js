'use strict';
// End to end against recorded Cachet answers (tests/recorded/cachetApi.js,
// sample data written by hand in the shape of Cachet's API v1 documentation,
// not captured from a real status page): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new incident and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCachetApi, ORIGIN } = require('./recorded/cachetApi');
const connector = require('../main');

const api = createCachetApi();

runRecordedApiSuite({
  name: 'Cachet',
  type: 'source-cachet',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_token: ` ${api.token} ` },
  badConfig: { url: ORIGIN, api_token: 'wrong' },
  badMessage: /Cachet refused the API token \(You are not authorized to view this content\.\)/,
  streams: ['components', 'component_groups', 'incidents', 'metrics'],
  first: { components: 2, component_groups: 1, incidents: 140, metrics: 1 },
  // Every stream is read whole again, with the new incident.
  second: { components: 2, component_groups: 1, incidents: 141, metrics: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/incidents' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.incidents WHERE visible = 0'), 24);
    const [r] = await warehouse("SELECT status_name AS s, strftime(updated_at, '%Y-%m-%d %H:%M') AS u FROM raw.components WHERE id = 2");
    assert.deepEqual({ ...r }, { s: 'Performance Issues', u: '2026-01-08 10:00' });
  },
});
