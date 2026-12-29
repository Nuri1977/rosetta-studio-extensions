'use strict';
// Code the OKX config cannot say on its own.
//
// - OKX answers { code, msg, data }, and code is "0" only when the call
//   worked; data stops the read with the message otherwise.
// - candles: a candle comes as a list of text [ts, open, high, low, close,
//   volume, volume in currency, volume in quote currency, confirm], newest
//   first; this makes one record of each.

const data = (body) => {
  if (!body || body.code !== '0') throw new Error(`OKX refused the request: ${(body && body.msg) || 'no message'}`);
  return body.data || [];
};

const candles = (body) => data(body).map(([ts, open, high, low, close, volume, volumeCcy, volumeQuote, confirm]) => ({
  ts: Number(ts), open, high, low, close, volume, volume_currency: volumeCcy, volume_quote: volumeQuote, confirm,
}));

module.exports = { data, candles };
