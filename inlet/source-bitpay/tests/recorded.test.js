'use strict';
// End to end against a recorded BitPay API (tests/recorded/bitpayApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a changed rate and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitpayApi, ORIGIN } = require('./recorded/bitpayApi');
const connector = require('../main');

const api = createBitpayApi();

runRecordedApiSuite({
  name: 'BitPay',
  type: 'source-bitpay',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { bases: 'btc, ETH' },
  streams: ['currencies', 'rates'],
  first: { currencies: 3, rates: 5 },
  second: { currencies: 3, rates: 5 },
  after: async ({ warehouse }) => {
    const r = await warehouse("SELECT base, code, rate FROM raw.rates WHERE code = 'USD' ORDER BY base");
    assert.deepEqual(r, [{ base: 'BTC', code: 'USD', rate: 95500 }, { base: 'ETH', code: 'USD', rate: 3400.1 }]);
    const c = await warehouse("SELECT code, decimals::VARCHAR AS d, payout_enabled, chain FROM raw.currencies WHERE code IN ('ETH', 'USD') ORDER BY code");
    assert.deepEqual(c, [{ code: 'ETH', d: '1000000000000000000', payout_enabled: true, chain: 'ETH' }, { code: 'USD', d: '100', payout_enabled: true, chain: null }]);
  },
});
