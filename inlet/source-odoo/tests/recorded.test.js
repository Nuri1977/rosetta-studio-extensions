'use strict';
// End to end against recorded Odoo answers (tests/recorded/odooApi.js, sample
// data written by hand in the shape of the Odoo JSON-2 API, not captured from a
// real database): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new contact, a
// changed contact and an invoice that was paid, and an incremental sync that
// reads only records changed since the last one read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOdooApi, ORIGIN } = require('./recorded/odooApi');
const connector = require('../main');

const api = createOdooApi();

runRecordedApiSuite({
  name: 'Odoo',
  type: 'source-odoo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/odoo/contacts `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Odoo refused the API key \(Invalid apikey\)/,
  streams: ['partners', 'products', 'sale_orders', 'invoices', 'leads'],
  first: { partners: 450, products: 1, sale_orders: 1, invoices: 1, leads: 1 },
  // Each stream reads again from its last write_date: the newest record read
  // before, plus what changed.
  second: { partners: 3, products: 1, sale_orders: 1, invoices: 1, leads: 1 },
  after: async ({ n, warehouse, requests }) => {
    const offsets = requests.filter((r) => r.path === '/json/2/res.partner/search_read').map((r) => r.body.offset);
    assert.deepEqual(offsets.slice(0, 4), [0, 200, 200, 400]); // one 429, asked again
    assert.equal(await n('SELECT count(*) AS n FROM raw.partners'), 451);
    assert.equal(await n("SELECT count(*) AS n FROM raw.partners WHERE id = 10 AND email = 'new@example.com'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.partners WHERE email IS NULL'), 150);
    assert.equal(await n('SELECT count(*) AS n FROM raw.partners WHERE NOT active'), 1);
    const [i] = await warehouse("SELECT payment_state AS p, amount_residual AS r, partner_name AS pn, currency, invoice_date::VARCHAR AS d FROM raw.invoices");
    assert.deepEqual({ ...i }, { p: 'paid', r: 0, pn: 'Acme Corp', currency: 'EUR', d: '2026-12-01' });
    const [l] = await warehouse('SELECT stage_name AS s, date_deadline AS d FROM raw.leads');
    assert.deepEqual({ ...l }, { s: 'Qualified', d: null });
  },
});
