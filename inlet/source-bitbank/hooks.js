'use strict';
// Code the bitbank config cannot say on its own.
//
// - candles(body): the candlestick answer holds lists
//   ([open, high, low, close, volume, time in ms], ...) inside
//   data.candlestick[]; this names the parts.

const candles = (body) => ((body && body.data && body.data.candlestick) || []).flatMap((c) => (c.ohlcv || []).filter(Array.isArray).map(([open, high, low, close, volume, time]) => ({ type: c.type, open, high, low, close, volume, time })));

module.exports = { candles };
