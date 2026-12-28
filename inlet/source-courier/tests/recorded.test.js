'use strict';
// End to end against recorded Courier answers (tests/recorded/courierApi.js,
// sample data written by hand in the shape of Courier's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// message and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCourierApi, ORIGIN } = require('./recorded/courierApi');
const connector = require('../main');

const api = createCourierApi();

runRecordedApiSuite({
  name: 'Courier',
  type: 'source-courier',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Courier refused the API key \(Unauthorized\)/,
  streams: ['messages', 'notifications', 'lists', 'brands', 'audiences'],
  first: { messages: 30, notifications: 1, lists: 2, brands: 1, audiences: 1 },
  // No incremental reads: every stream is read whole again, with the new message.
  second: { messages: 31, notifications: 1, lists: 2, brands: 1, audiences: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/messages' && r.query.get('cursor') === '20'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.messages WHERE status = 'UNDELIVERABLE' AND reason = 'BOUNCED'"), 7);
    const [m] = await warehouse("SELECT recipient, enqueued IS NOT NULL AS e, json_extract_string(providers, '$[0].provider') AS p FROM raw.messages WHERE id = '1-6msg3'");
    assert.deepEqual({ ...m }, { recipient: 'user-3', e: true, p: 'sendgrid' });
    const [b] = await warehouse("SELECT name, version, published IS NOT NULL AS p FROM raw.brands WHERE id = 'brand1'");
    assert.deepEqual({ ...b }, { name: 'Acme', version: 'v2', p: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.audiences WHERE json_extract_string(filter, '$.path') = 'plan'"), 1);
  },
});
