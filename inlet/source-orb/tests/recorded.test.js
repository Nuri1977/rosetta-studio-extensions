'use strict';
// End to end against recorded Orb answers (tests/recorded/orbApi.js, sample
// data written by hand in the shape of Orb's API reference, not captured from
// a real account): check, discover, a first sync of every stream into a
// DuckDB warehouse (with one rate limit answer on the way), then a new
// invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOrbApi, ORIGIN } = require('./recorded/orbApi');
const connector = require('../main');

const api = createOrbApi();

runRecordedApiSuite({
  name: 'Orb',
  type: 'source-orb',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' orb_recorded_key ' },
  badConfig: { api_key: 'orb_wrong' },
  badMessage: /Orb refused the API key \(API key is invalid\)/,
  streams: ['customers', 'plans', 'subscriptions', 'invoices', 'credit_notes'],
  first: { customers: 120, plans: 1, subscriptions: 40, invoices: 230, credit_notes: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { customers: 120, plans: 1, subscriptions: 40, invoices: 231, credit_notes: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/invoices' && r.query.get('cursor') === 'c_200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices'), 231);
    const [i] = await warehouse("SELECT customer_id AS c, status AS s, amount_due AS d, paid_at IS NULL AS u, json_extract(line_items, '$[0].quantity')::INTEGER AS q FROM raw.invoices WHERE id = 'inv_45'");
    assert.deepEqual({ ...i, d: Number(i.d) }, { c: 'cus_5', s: 'issued', d: 120.5, u: true, q: 12050 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.customers WHERE balance < 0'), 12);
  },
});
