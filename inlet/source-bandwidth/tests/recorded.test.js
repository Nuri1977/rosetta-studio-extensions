'use strict';
// End to end against recorded Bandwidth answers (tests/recorded/bandwidthApi.js,
// sample data written by hand in the shape of Bandwidth's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new message and a new call, and a second, incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBandwidthApi, MESSAGING, VOICE } = require('./recorded/bandwidthApi');
const connector = require('../main');

const api = createBandwidthApi();

runRecordedApiSuite({
  name: 'Bandwidth',
  type: 'source-bandwidth',
  connector,
  api: { origins: { [MESSAGING]: api.handler, [VOICE]: api.handler }, advance: api.advance },
  config: { account_id: ` ${api.account} `, username: api.user, password: api.pass },
  badConfig: { account_id: api.account, username: api.user, password: 'wrong' },
  badMessage: /Bandwidth refused the API user \(Authentication Failed\)/,
  streams: ['messages', 'calls', 'recordings', 'conferences'],
  first: { messages: 1450, calls: 1100, recordings: 18, conferences: 7 },
  second: { messages: 22, calls: 98, recordings: 18, conferences: 7 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/messages') && r.query.get('pageToken') === '1000'), 'follows nextPageToken');
    assert.ok(requests.some((r) => r.path.endsWith('/calls') && r.query.get('pageToken') === '1000'), 'follows the Link header');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 1451);
    const [m] = await warehouse("SELECT message_status, error_code, message_type FROM raw.messages WHERE message_id = 'msg20abc'");
    assert.deepEqual({ ...m }, { message_status: 'FAILED', error_code: 4720n, message_type: 'mms' });
  },
});
