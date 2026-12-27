'use strict';
// End to end against recorded Dolibarr answers (tests/recorded/dolibarrApi.js,
// sample data written by hand in the shape of the Dolibarr REST API, not
// captured from a real install): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way, and
// a list that ends on a full page, so its next page answers 404), then a new
// third party and a paid invoice, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDolibarrApi, ORIGIN } = require('./recorded/dolibarrApi');
const connector = require('../main');

const api = createDolibarrApi();

runRecordedApiSuite({
  name: 'Dolibarr',
  type: 'source-dolibarr',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/index.php/ `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Dolibarr refused the API key \(Unauthorized: Access denied\)/,
  streams: ['thirdparties', 'contacts', 'products', 'invoices', 'orders', 'users'],
  first: { thirdparties: 100, contacts: 1, products: 2, invoices: 2, orders: 1, users: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { thirdparties: 101, contacts: 1, products: 2, invoices: 2, orders: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/index.php/thirdparties' && r.query.get('page') === '1' && r.query.get('limit') === '100'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.thirdparties WHERE fournisseur = 1'), 10);
    const [p] = await warehouse("SELECT price::DOUBLE AS p, type::INTEGER AS t, stock_reel AS s FROM raw.products WHERE ref = 'SUPPORT-H'");
    assert.deepEqual({ ...p }, { p: 50, t: 1, s: null });
    assert.equal(await n('SELECT count(*) AS n FROM raw.invoices WHERE paye = 1'), 2);
    const [i] = await warehouse("SELECT total_ttc::DOUBLE AS t, json_array_length(lines)::INTEGER AS l, strftime(date_lim_reglement::TIMESTAMPTZ AT TIME ZONE 'UTC', '%Y') >= '2026' AS d FROM raw.invoices WHERE ref = 'FA2601-0001'");
    assert.deepEqual({ ...i }, { t: 23.6, l: 1, d: true });
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'users'")).map((x) => x.c);
    assert.ok(!cols.includes('api_key') && !cols.includes('pass_indatabase_crypted'));
  },
});
