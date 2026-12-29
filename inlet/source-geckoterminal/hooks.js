'use strict';
// Code the GeckoTerminal config cannot say on its own.
//
// - ohlcv(body): the candle answer puts each day in a list of values
//   (data.attributes.ohlcv_list: [[unix_seconds, open, high, low, close, volume], ...]);
//   this names the parts.

const ohlcv = (body) => {
  const list = body && body.data && body.data.attributes && Array.isArray(body.data.attributes.ohlcv_list) ? body.data.attributes.ohlcv_list : [];
  return list.filter(Array.isArray).map((e) => ({ time: Number(e[0]), open: e[1], high: e[2], low: e[3], close: e[4], volume: e[5] }));
};

module.exports = { ohlcv };
