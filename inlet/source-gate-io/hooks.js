'use strict';
// Code the Gate config cannot say on its own.
//
// - gateCandles: a candle comes as a list of texts [open time in seconds,
//   quote volume, close, high, low, open, base volume, whether the day is
//   closed]; this makes one record of each.

const gateCandles = (body) => (Array.isArray(body) ? body : []).filter(Array.isArray).map(([t, quoteVolume, close, high, low, open, baseVolume, closed]) => ({
  open_time: Number(t), quote_volume: quoteVolume, close, high, low, open, base_volume: baseVolume, closed: closed === undefined ? null : String(closed) === 'true',
}));

module.exports = { gateCandles };
