'use strict';
// End to end against recorded 46elks answers (tests/recorded/elksApi.js,
// sample data written by hand in the shape of the 46elks API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// ten new SMS and a second sync back to the saved created time.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElksApi, ORIGIN } = require('./recorded/elksApi');
const connector = require('../main');

const api = createElksApi();

runRecordedApiSuite({
  name: '46elks',
  type: 'source-46elks',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: ' u4f1c2 ', password: 'elks-pass' },
  badConfig: { username: 'u4f1c2', password: 'wrong' },
  badMessage: /46elks refused the API username and password/,
  streams: ['account', 'numbers', 'sms', 'mms', 'calls'],
  first: { account: 1, numbers: 1, sms: 260, mms: 5, calls: 40 },
  second: { account: 1, numbers: 1, sms: 11, mms: 1, calls: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/a1/sms' && r.query.get('end') === '2026-05-02T06:13:00.000'), 'reads back to the saved time');
    assert.equal(await n('SELECT count(*) AS n FROM raw.sms'), 270);
    const [s] = await warehouse("SELECT strftime(created, '%Y-%m-%d %H:%M') AS c, cost::INT AS k FROM raw.sms WHERE id = 's265'");
    assert.deepEqual({ ...s }, { c: '2026-05-02 06:55', k: 3500 });
  },
});
