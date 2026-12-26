'use strict';
// End to end against recorded Tremendous answers
// (tests/recorded/tremendousApi.js, sample data written by hand in the shape
// of Tremendous's API reference, not captured from a real organization):
// check, discover, a first sync of every stream into a DuckDB warehouse (with
// one rate limit answer on the way), then a new order and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTremendousApi, ORIGIN } = require('./recorded/tremendousApi');
const connector = require('../main');

const api = createTremendousApi();

runRecordedApiSuite({
  name: 'Tremendous',
  type: 'source-tremendous',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { environment: 'production', api_key: ' PROD_recorded ' },
  badConfig: { api_key: 'PROD_wrong' },
  badMessage: /Tremendous refused the API key \(Unauthorized: invalid API key\)/,
  streams: ['orders', 'rewards', 'campaigns', 'funding_sources', 'members'],
  first: { orders: 210, rewards: 210, campaigns: 1, funding_sources: 1, members: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { orders: 211, rewards: 211, campaigns: 1, funding_sources: 1, members: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/rewards' && r.query.get('offset') === '200'));
    const [r] = await warehouse("SELECT amount::INTEGER AS a, currency AS c, delivery_status AS s FROM raw.rewards WHERE id = 'RWD14'");
    assert.deepEqual(r, { a: 25, c: 'USD', s: 'FAILED' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.orders WHERE status = 'PENDING APPROVAL'"), 22);
    assert.equal(await n('SELECT available_cents::INTEGER AS n FROM raw.funding_sources'), 500000);
  },
});
