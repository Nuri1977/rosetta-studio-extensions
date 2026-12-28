'use strict';
// Code the Coins.ph config cannot say on its own.
//
// - klines(body): the candles answer puts each candle in a list of values
//   ([openTime, open, high, low, close, volume, closeTime, quoteVolume,
//   trades, ...]); this names the parts.

const klines = (body) => (Array.isArray(body) ? body.filter(Array.isArray).map((r) => ({ t: Number(r[0]), o: r[1], h: r[2], l: r[3], c: r[4], v: r[5], ct: Number(r[6]), qv: r[7], n: r[8] })) : []);

module.exports = { klines };
