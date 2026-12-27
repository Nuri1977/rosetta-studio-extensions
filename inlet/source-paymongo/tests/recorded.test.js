'use strict';
// End to end against recorded PayMongo answers (tests/recorded/paymongoApi.js,
// sample data written by hand in the shape of PayMongo's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new payment and a changed one and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPaymongoApi, ORIGIN } = require('./recorded/paymongoApi');
const connector = require('../main');

const api = createPaymongoApi();

runRecordedApiSuite({
  name: 'PayMongo',
  type: 'source-paymongo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { secret_key: ` ${api.key} ` },
  badConfig: { secret_key: 'sk_test_wrong' },
  badMessage: /PayMongo refused the secret key \(API key sk_test_wrong is invalid\.?\)/,
  streams: ['payments', 'refunds', 'webhooks'],
  first: { payments: 230, refunds: 2, webhooks: 1 },
  second: { payments: 231, refunds: 2, webhooks: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/payments' && r.query.get('after') === 'pay_000031'), 'pages after the last id');
    const [p] = await warehouse("SELECT status, amount AS a, strftime(created_at, '%Y-%m-%d %H:%M') AS c FROM raw.payments WHERE id = 'pay_000010'");
    assert.deepEqual({ ...p }, { status: 'paid', a: 10010n, c: '2026-01-01 10:00' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.payments WHERE status = 'failed'"), 22);
    const cols = await warehouse("SELECT column_name FROM information_schema.columns WHERE table_name = 'webhooks' AND column_name = 'secret_key'");
    assert.equal(cols.length, 0, 'the webhook secret is not stored');
  },
});
