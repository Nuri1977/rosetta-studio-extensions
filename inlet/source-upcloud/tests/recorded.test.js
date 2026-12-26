'use strict';
// End to end against recorded UpCloud answers (tests/recorded/upcloudApi.js,
// sample data written by hand in the shape of UpCloud's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// started and a new server, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUpcloudApi, ORIGIN } = require('./recorded/upcloudApi');
const connector = require('../main');

const api = createUpcloudApi();

runRecordedApiSuite({
  name: 'UpCloud',
  type: 'source-upcloud',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { username: api.user, password: 'wrong' },
  badMessage: /UpCloud refused the sign-in \(Authentication failed/,
  streams: ['zones', 'servers', 'storages', 'ip_addresses', 'networks'],
  first: { zones: 2, servers: 130, storages: 2, ip_addresses: 1, networks: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { zones: 2, servers: 131, storages: 2, ip_addresses: 1, networks: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/1.3/server' && r.query.get('offset') === '100' && r.query.get('limit') === '100'));
    const [s] = await warehouse("SELECT state, CAST(memory_amount AS INTEGER) AS m, labels->>'$[0].value' AS env FROM raw.servers WHERE uuid = '003-srv'");
    assert.deepEqual(s, { state: 'started', m: 2048, env: 'prod' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.storages WHERE type = 'backup'"), 1);
  },
});
