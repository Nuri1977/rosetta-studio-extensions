'use strict';
// Code the Kraken config cannot say on its own.
//
// - Kraken answers every public call with HTTP 200 and { error: [...],
//   result }, so a refused call (an unknown pair, a rate limit) only shows in
//   the error list; these hooks stop the read with that error.
// - entries: assets, asset pairs and tickers come as an object keyed by the
//   asset or pair name; this makes one record of each entry, with its key.
// - ohlc: the OHLC answer is { <pair name>: [[time, open, high, low, close,
//   vwap, volume, count], ...], last }; this makes one record a candle.

const result = (body) => {
  const errors = (body && body.error) || [];
  if (errors.length) throw new Error(`Kraken refused the request: ${errors.join('; ')}`);
  return (body && body.result) || {};
};

const entries = (body) => Object.entries(result(body)).map(([key, value]) => ({ key, ...value }));

const ohlc = (body) => {
  const res = result(body);
  const rows = Object.values(res).find(Array.isArray) || [];
  return rows.map(([time, open, high, low, close, vwap, volume, count]) => ({ time, open, high, low, close, vwap, volume, count }));
};

module.exports = { entries, ohlc };
