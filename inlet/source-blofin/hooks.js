'use strict';
// Code the BloFin config cannot say on its own.
//
// - candles(body): the candles answer puts each candle in a list of values
//   (data: [[ts, open, high, low, close, vol, volCurrency, volCurrencyQuote,
//   confirm], ...]); this names the parts.

const candles = (body) => ((body && Array.isArray(body.data)) ? body.data.filter(Array.isArray).map((r) => ({ t: Number(r[0]), o: r[1], h: r[2], l: r[3], c: r[4], v: r[5], vc: r[6], vq: r[7], done: r[8] === '1' })) : []);

module.exports = { candles };
