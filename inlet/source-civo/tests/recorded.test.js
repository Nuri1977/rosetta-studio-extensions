'use strict';
// End to end against recorded Civo answers (tests/recorded/civoApi.js,
// sample data written by hand in the shape of Civo's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// for two regions into a DuckDB warehouse (with one rate limit answer on the
// way), then a new instance and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCivoApi, ORIGIN } = require('./recorded/civoApi');
const connector = require('../main');

const api = createCivoApi();

runRecordedApiSuite({
  name: 'Civo',
  type: 'source-civo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, regions: 'lon1, FRA1' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Civo refused the API key \(The API key provided is invalid\)/,
  streams: ['instances', 'kubernetes_clusters', 'networks', 'firewalls', 'volumes', 'load_balancers'],
  first: { instances: 131, kubernetes_clusters: 1, networks: 2, firewalls: 2, volumes: 1, load_balancers: 1 },
  second: { instances: 132, kubernetes_clusters: 1, networks: 2, firewalls: 2, volumes: 1, load_balancers: 1 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/instances' && r.query.get('page') === '2' && r.query.get('region') === 'LON1'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.instances WHERE region = 'LON1'"), 131);
  },
});
