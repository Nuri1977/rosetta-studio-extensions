'use strict';
// End to end against recorded Telnyx answers (tests/recorded/telnyxApi.js,
// sample data written by hand in the shape of Telnyx's API v2 reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new phone number and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTelnyxApi, ORIGIN } = require('./recorded/telnyxApi');
const connector = require('../main');

const api = createTelnyxApi();

runRecordedApiSuite({
  name: 'Telnyx',
  type: 'source-telnyx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Telnyx refused the API key \(The API key looks malformed\. Check that you copied it correctly\.\)/,
  streams: ['phone_numbers', 'messaging_profiles', 'connections', 'number_orders'],
  first: { phone_numbers: 520, messaging_profiles: 1, connections: 1, number_orders: 1 },
  // Every stream is read whole again, with the new number.
  second: { phone_numbers: 521, messaging_profiles: 1, connections: 1, number_orders: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/phone_numbers' && r.query.get('page[number]') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.phone_numbers WHERE messaging_profile_id IS NOT NULL"), 260);
    const [r] = await warehouse("SELECT connection_name AS c, record_type AS t FROM raw.connections");
    assert.deepEqual({ ...r }, { c: 'Office PBX', t: 'credential_connection' });
  },
});
