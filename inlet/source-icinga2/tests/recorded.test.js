'use strict';
// End to end against recorded Icinga 2 answers (tests/recorded/icinga2Api.js,
// sample data written by hand in the shape of Icinga's API documentation, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one 503 answer on the way), then a recovered
// host, a new service and a removed comment, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createIcinga2Api, ORIGIN } = require('./recorded/icinga2Api');
const connector = require('../main');

const api = createIcinga2Api();

runRecordedApiSuite({
  name: 'Icinga 2',
  type: 'source-icinga2',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/v1/`, username: ` ${api.user} `, password: api.pass },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /Icinga 2 refused the API user or password/,
  streams: ['hosts', 'services', 'downtimes', 'comments'],
  first: { hosts: 2, services: 3, downtimes: 1, comments: 1 },
  // Every stream is read whole each time.
  second: { hosts: 2, services: 4, downtimes: 1, comments: 0 },
  after: async ({ warehouse }) => {
    const [h] = await warehouse("SELECT state::INTEGER AS state, output, strftime(last_check, '%Y-%m-%d') AS day FROM raw.hosts WHERE name = 'web-2'");
    assert.deepEqual(h, { state: 0, output: 'PING OK - Packet loss = 0%', day: '2026-12-31' });
    const [s] = await warehouse("SELECT host_name, service, state::INTEGER AS state, acknowledgement::INTEGER AS ack FROM raw.services WHERE name = 'web-2!http'");
    assert.deepEqual(s, { host_name: 'web-2', service: 'http', state: 2, ack: 1 });
  },
});
