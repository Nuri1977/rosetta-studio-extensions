'use strict';
// End to end against a recorded WOO X API (tests/recorded/wooXApi.js, sample
// data written by hand in the shape of the documented API, not captured from
// the real service): check, discover, a first sync into a DuckDB warehouse,
// then a new trade and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWooXApi, ORIGIN } = require('./recorded/wooXApi');
const connector = require('../main');

const api = createWooXApi();

runRecordedApiSuite({
  name: 'WOO X',
  type: 'source-woo-x',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { symbols: 'spot_btc_usdt, PERP_BTC_USDT' },
  streams: ['instruments', 'tokens', 'futures', 'trades'],
  first: { instruments: 2, tokens: 3, futures: 1, trades: 3 },
  second: { instruments: 2, tokens: 3, futures: 1, trades: 2 },
  after: async ({ warehouse }) => {
    const rows = await warehouse("SELECT symbol, count(*)::INTEGER AS n, max(executed_at)::VARCHAR AS t FROM raw.trades GROUP BY 1 ORDER BY 1");
    assert.deepEqual(rows, [{ symbol: 'PERP_BTC_USDT', n: 1, t: '2026-12-27 08:59:00+00' }, { symbol: 'SPOT_BTC_USDT', n: 3, t: '2026-12-27 09:05:00+00' }]);
    const f = await warehouse("SELECT next_funding_time::VARCHAR AS t, high_24h FROM raw.futures");
    assert.deepEqual(f[0], { t: '2026-12-27 16:00:00+00', high_24h: 95500 });
  },
});
