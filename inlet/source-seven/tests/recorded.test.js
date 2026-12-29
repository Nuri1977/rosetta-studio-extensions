'use strict';
// End to end against recorded seven answers (tests/recorded/sevenApi.js,
// sample data written by hand in the shape of the seven API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then five new
// SMS and a second sync from the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSevenApi, ORIGIN, KEY } = require('./recorded/sevenApi');
const connector = require('../main');

const api = createSevenApi();

runRecordedApiSuite({
  name: 'seven',
  type: 'source-seven',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /seven refused the API key/,
  streams: ['balance', 'outbound_sms', 'inbound_sms', 'voice_calls', 'contacts', 'groups'],
  first: { balance: 1, outbound_sms: 250, inbound_sms: 12, voice_calls: 3, contacts: 130, groups: 2 },
  second: { balance: 1, outbound_sms: 15, inbound_sms: 2, voice_calls: 1, contacts: 130, groups: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/journal/outbound' && r.query.get('date_from') === '2026-05-16'), 'reads from the saved day');
    assert.equal(await n('SELECT count(*) AS n FROM raw.outbound_sms'), 255);
    const [s] = await warehouse("SELECT strftime(timestamp, '%Y-%m-%d %H:%M') AS t, price AS p FROM raw.outbound_sms WHERE id = '7252'");
    assert.deepEqual({ ...s }, { t: '2026-05-16 18:00', p: 0.075 });
  },
});
