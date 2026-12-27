'use strict';
// End to end against recorded Quaderno answers (tests/recorded/quadernoApi.js,
// sample data written by hand in the shape of Quaderno's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// paid and a new invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createQuadernoApi, ORIGIN } = require('./recorded/quadernoApi');
const connector = require('../main');

const api = createQuadernoApi();

runRecordedApiSuite({
  name: 'Quaderno',
  type: 'source-quaderno',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account: ' acme.quadernoapp.com ', api_key: ` ${api.key} ` },
  badConfig: { account: 'acme', api_key: 'wrong' },
  badMessage: /Quaderno refused the API key/,
  streams: ['contacts', 'invoices', 'credits', 'items'],
  first: { contacts: 2, invoices: 3, credits: 1, items: 1 },
  // Every stream is read whole again.
  second: { contacts: 2, invoices: 4, credits: 1, items: 1 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse('SELECT state, total_cents::INTEGER AS total, contact_id::INTEGER AS contact FROM raw.invoices WHERE id = 803');
    assert.deepEqual(i, { state: 'paid', total: 12000, contact: 12 });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.invoices');
    assert.deepEqual(n, { n: 4 });
  },
});
