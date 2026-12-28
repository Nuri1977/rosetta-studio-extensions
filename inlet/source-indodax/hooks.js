'use strict';
// Code the Indodax config cannot say on its own.
//
// - tickers: ticker_all answers one object keyed by pair (btc_idr), and the
//   volume fields are named after the pair's coins (vol_btc, vol_idr); this
//   makes one record per pair with the two volumes under fixed names.
// - increments: price_increments answers one object keyed by pair; this
//   makes one record per pair.

const tickers = (body) => Object.entries((body && body.tickers) || {}).map(([pair, t]) => {
  const [coin, quote] = pair.split('_');
  return { pair, server_time: t.server_time, last: t.last, buy: t.buy, sell: t.sell, high: t.high, low: t.low, base_volume: t[`vol_${quote}`], traded_volume: t[`vol_${coin}`] };
});

const increments = (body) => Object.entries((body && body.increments) || {}).map(([pair, increment]) => ({ pair, increment }));

module.exports = { tickers, increments };
