'use strict';
// End to end against recorded Consul answers (tests/recorded/consulApi.js,
// sample data written by hand in the shape of Consul's API documentation, not
// captured from a real datacenter): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new node with a service and check, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createConsulApi, ORIGIN } = require('./recorded/consulApi');
const connector = require('../main');

const api = createConsulApi();

runRecordedApiSuite({
  name: 'Consul',
  type: 'source-consul',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Consul refused the token/,
  streams: ['nodes', 'service_instances', 'checks', 'members'],
  first: { nodes: 2, service_instances: 3, checks: 3, members: 1 },
  // Every stream is read whole each time.
  second: { nodes: 3, service_instances: 4, checks: 4, members: 1 },
  after: async ({ warehouse }) => {
    const [s] = await warehouse("SELECT service, port::INTEGER AS port FROM raw.service_instances WHERE node = 'node-1' AND id = 'api-1'");
    assert.deepEqual(s, { service: 'api', port: 9090 });
    const [c] = await warehouse("SELECT status, service_name FROM raw.checks WHERE node = 'node-2'");
    assert.deepEqual(c, { status: 'critical', service_name: 'web' });
  },
});
