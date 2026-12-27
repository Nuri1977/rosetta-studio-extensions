'use strict';
// End to end against recorded ServerPilot answers (tests/recorded/serverpilotApi.js,
// sample data written by hand in the shape of ServerPilot's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// app and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createServerPilotApi, ORIGIN } = require('./recorded/serverpilotApi');
const connector = require('../main');

const api = createServerPilotApi();

runRecordedApiSuite({
  name: 'ServerPilot',
  type: 'source-serverpilot',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: ` ${api.id} `, api_key: ` ${api.key} ` },
  badConfig: { client_id: api.id, api_key: 'wrong' },
  badMessage: /ServerPilot refused the client ID or API key \(Invalid credentials\.\)/,
  streams: ['servers', 'sysusers', 'apps', 'dbs'],
  first: { servers: 2, sysusers: 2, apps: 5, dbs: 1 },
  // No incremental reads: every stream is read whole again, with the new app.
  second: { servers: 2, sysusers: 2, apps: 6, dbs: 1 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.apps'), 6);
    const [a] = await warehouse("SELECT serverid AS s, json_extract_string(domains, '$[0]') AS d, year(datecreated) > 2000 AS t FROM raw.apps WHERE id = 'app1'");
    assert.deepEqual({ ...a }, { s: 'srv1', d: 'site1.example.com', t: true });
    const [d] = await warehouse("SELECT user_name AS u FROM raw.dbs WHERE id = 'db1'");
    assert.equal(d.u, 'site1');
  },
});
