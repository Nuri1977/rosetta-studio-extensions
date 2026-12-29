'use strict';
// Code the CoinJar config cannot say on its own.
//
// - candles(body): the candles answer is a list of lists
//   ([[time, open, high, low, close, volume], ...]); this names the parts.

const candles = (body) => (Array.isArray(body) ? body.filter(Array.isArray).map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume })) : []);

module.exports = { candles };
