'use strict';
// Code the Binance config cannot say on its own.
//
// - klines: a candle comes as a list [open time, open, high, low, close,
//   volume, close time, quote volume, trade count, taker buy base volume,
//   taker buy quote volume, unused]; this makes one record of each.

const klines = (body) => (Array.isArray(body) ? body : []).map(([openTime, open, high, low, close, volume, closeTime, quoteVolume, count, takerBase, takerQuote]) => ({
  open_time: openTime, open, high, low, close, volume, close_time: closeTime, quote_volume: quoteVolume, trade_count: count, taker_buy_base_volume: takerBase, taker_buy_quote_volume: takerQuote,
}));

module.exports = { klines };
