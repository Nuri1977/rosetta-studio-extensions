'use strict';
// End to end against recorded Syncro answers (tests/recorded/syncroApi.js,
// sample data written by hand in the shape of Syncro's API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// resolved ticket and a paid invoice and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSyncroApi, ORIGIN } = require('./recorded/syncroApi');
const connector = require('../main');

const api = createSyncroApi();

runRecordedApiSuite({
  name: 'Syncro',
  type: 'source-syncro',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: ' acme.syncromsp.com ', api_token: ` ${api.token} `, start_date: '2026-12-01' },
  badConfig: { subdomain: 'acme', api_token: 'wrong' },
  badMessage: /Syncro refused the API token/,
  streams: ['customers', 'contacts', 'tickets', 'invoices', 'assets'],
  first: { customers: 2, contacts: 1, tickets: 3, invoices: 1, assets: 1 },
  // Tickets and invoices changed after the newest change seen.
  second: { customers: 2, contacts: 1, tickets: 1, invoices: 1, assets: 1 },
  after: async ({ warehouse }) => {
    const [t] = await warehouse('SELECT status, customer_name, resolved_at IS NOT NULL AS resolved FROM raw.tickets WHERE id = 7001');
    assert.deepEqual(t, { status: 'Resolved', customer_name: 'Harbor Dental', resolved: true });
    const [i] = await warehouse('SELECT is_paid, total::DOUBLE AS total FROM raw.invoices WHERE id = 8001');
    assert.deepEqual(i, { is_paid: true, total: 158.25 });
  },
});
