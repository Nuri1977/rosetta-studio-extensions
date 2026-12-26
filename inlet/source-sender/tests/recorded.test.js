'use strict';
// End to end against recorded Sender answers (tests/recorded/senderApi.js,
// sample data written by hand in the shape of the Sender API v2 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new subscriber and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSenderApi, ORIGIN } = require('./recorded/senderApi');
const connector = require('../main');

const api = createSenderApi();

runRecordedApiSuite({
  name: 'Sender',
  type: 'source-sender',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Sender refused the API token \(Unauthenticated\.\)/,
  streams: ['subscribers', 'groups', 'campaigns'],
  first: { subscribers: 215, groups: 1, campaigns: 1 },
  // Every stream is read whole again, with the new subscriber.
  second: { subscribers: 216, groups: 1, campaigns: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/subscribers' && r.query.get('page') === '3'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.subscribers WHERE email_status = 'unsubscribed'"), 5);
    const [r] = await warehouse('SELECT opens::INTEGER AS o, "from" AS f FROM raw.campaigns');
    assert.deepEqual({ ...r }, { o: 97, f: 'Example Co' });
  },
});
