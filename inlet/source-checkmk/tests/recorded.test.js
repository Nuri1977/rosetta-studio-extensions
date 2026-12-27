'use strict';
// End to end against recorded Checkmk answers (tests/recorded/checkmkApi.js,
// sample data written by hand in the shape of Checkmk's REST API documentation,
// not captured from a real site): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one 503 answer on the way), then a new host and
// a recovered one, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCheckmkApi, ORIGIN } = require('./recorded/checkmkApi');
const connector = require('../main');

const api = createCheckmkApi();

runRecordedApiSuite({
  name: 'Checkmk',
  type: 'source-checkmk',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}${api.site}/check_mk/api/1.0/`, username: ` ${api.user} `, secret: api.secret },
  badConfig: { url: `${ORIGIN}${api.site}`, username: api.user, secret: 'wrong' },
  badMessage: /Checkmk refused the automation user or secret \(You need to be authenticated/,
  streams: ['hosts', 'folders', 'host_groups', 'host_states', 'service_states'],
  first: { hosts: 2, folders: 1, host_groups: 1, host_states: 2, service_states: 4 },
  // Every stream is read whole each time.
  second: { hosts: 3, folders: 1, host_groups: 1, host_states: 3, service_states: 5 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT folder, alias, labels->>'env' AS env FROM raw.hosts WHERE id = 'srv-3'");
    assert.deepEqual(h, { folder: '/windows', alias: 'Server 3', env: 'test' });
    const [st] = await warehouse("SELECT state::INTEGER AS state, num_services::INTEGER AS n FROM raw.host_states WHERE name = 'srv-2'");
    assert.deepEqual(st, { state: 0, n: 2 });
    const [s] = await warehouse("SELECT state::INTEGER AS state, check_command FROM raw.service_states WHERE host_name = 'srv-2' AND description = 'Memory'");
    assert.deepEqual(s, { state: 1, check_command: 'check_mk-memory' });
  },
});
