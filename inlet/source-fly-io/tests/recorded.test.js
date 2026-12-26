'use strict';
// End to end against recorded Fly.io answers (tests/recorded/flyIoApi.js,
// sample data written by hand in the shape of Fly.io's Machines API reference,
// not captured from a real organization): check, discover, a first sync of
// every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new Machine and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFlyIoApi, ORIGIN } = require('./recorded/flyIoApi');
const connector = require('../main');

const api = createFlyIoApi();

runRecordedApiSuite({
  name: 'Fly.io',
  type: 'source-fly-io',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.key} `, org_slug: 'acme-tea' },
  badConfig: { token: 'wrong', org_slug: 'acme-tea' },
  badMessage: /Fly\.io refused the API token \(token validation error\)/,
  streams: ['apps', 'machines', 'volumes'],
  first: { apps: 2, machines: 2, volumes: 1 },
  // Every stream is read whole again, with the new Machine.
  second: { apps: 2, machines: 3, volumes: 1 },
  after: async ({ warehouse }) => {
    const [m] = await warehouse("SELECT image, region, json_extract(config, '$.guest.memory_mb')::INTEGER AS mb FROM raw.machines WHERE id = '3d8d9e1f2a'");
    assert.deepEqual({ ...m }, { image: 'tea-web:deployment-01', region: 'ams', mb: 256 });
    const [v] = await warehouse('SELECT app_name, size_gb FROM raw.volumes');
    assert.deepEqual({ ...v }, { app_name: 'tea-web', size_gb: 3n });
  },
});
