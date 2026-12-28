'use strict';
// Code the Deribit config cannot say on its own.
//
// - candles: get_tradingview_chart_data answers one list per field
//   ({ result: { ticks, open, high, low, close, volume, cost } }); this makes
//   one record per tick.

const candles = (body) => {
  const r = (body && body.result) || {};
  const ticks = Array.isArray(r.ticks) ? r.ticks : [];
  const at = (k, i) => (Array.isArray(r[k]) ? r[k][i] : null);
  return ticks.map((time, i) => ({ time, open: at('open', i), high: at('high', i), low: at('low', i), close: at('close', i), volume: at('volume', i), cost: at('cost', i) }));
};

module.exports = { candles };
