'use strict';
// Code the GOPAX config cannot say on its own.
//
// - candles(body): the candle answer puts each candle in a list of values
//   ([[time_ms, low, high, open, close, volume], ...]); this names the parts.

const candles = (body) => (Array.isArray(body) ? body : []).filter(Array.isArray).map((e) => ({ time: Number(e[0]), low: e[1], high: e[2], open: e[3], close: e[4], volume: e[5] }));

module.exports = { candles };
