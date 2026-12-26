'use strict';
// End to end against recorded Lexoffice answers (tests/recorded/lexofficeApi.js,
// sample data written by hand in the shape of the Lexoffice Public API
// documentation, not captured from a real organization): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one rate limit answer
// on the way), then a new voucher and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLexofficeApi, ORIGIN } = require('./recorded/lexofficeApi');
const connector = require('../main');

const api = createLexofficeApi();

runRecordedApiSuite({
  name: 'Lexoffice',
  type: 'source-lexoffice',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Lexoffice refused the API key \(Unauthorized\)/,
  streams: ['contacts', 'vouchers', 'articles'],
  first: { contacts: 2, vouchers: 215, articles: 1 },
  // Every stream is read whole again, with the new voucher.
  second: { contacts: 2, vouchers: 216, articles: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/voucherlist' && r.query.get('page') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts WHERE archived'), 1);
    const [r] = await warehouse("SELECT company_name AS c, customer_number::INTEGER AS k FROM raw.contacts WHERE customer_number IS NOT NULL");
    assert.deepEqual({ ...r }, { c: 'Muster GmbH', k: 10001 });
  },
});
