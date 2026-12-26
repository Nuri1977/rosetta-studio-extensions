'use strict';
// End to end against recorded FreeScout answers (tests/recorded/freescoutApi.js,
// sample data written by hand in the shape of the API & Webhooks module's
// documentation, not captured from a real help desk): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a closed conversation and a new customer, and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFreescoutApi, ORIGIN } = require('./recorded/freescoutApi');
const connector = require('../main');

const api = createFreescoutApi();

runRecordedApiSuite({
  name: 'FreeScout',
  type: 'source-freescout',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /FreeScout refused the API key \(Unauthorized\)/,
  streams: ['mailboxes', 'users', 'tags', 'customers', 'conversations'],
  first: { mailboxes: 1, users: 1, tags: 1, customers: 70, conversations: 120 },
  // From the saved cursor on: the last record again, and what changed.
  second: { mailboxes: 1, users: 1, tags: 1, customers: 2, conversations: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/conversations' && r.query.get('page') === '3' && r.query.get('sortOrder') === 'asc'));
    assert.ok(requests.some((r) => r.path === '/api/customers' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(r.query.get('updatedSince') || '')));
    const [c] = await warehouse('SELECT status, CAST(assignee_id AS INTEGER) AS a, customer_email AS e FROM raw.conversations WHERE id = 10');
    assert.deepEqual(c, { status: 'closed', a: null, e: 'c10@example.com' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE address->>'city' = 'Skopje'"), 71);
  },
});
