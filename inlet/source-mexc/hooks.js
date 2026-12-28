'use strict';
// Code the MEXC config cannot say on its own.
//
// - klines: a candle comes as a list [open time, open, high, low, close,
//   volume, close time, quote volume]; this makes one record of each.

const klines = (body) => (Array.isArray(body) ? body : []).filter(Array.isArray).map(([openTime, open, high, low, close, volume, closeTime, quoteVolume]) => ({
  open_time: openTime, open, high, low, close, volume, close_time: closeTime, quote_volume: quoteVolume,
}));

module.exports = { klines };
