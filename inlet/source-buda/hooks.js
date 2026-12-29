'use strict';
// Code the Buda.com config cannot say on its own.
//
// - trades(body): the trades answer puts each trade in a list of values
//   (trades.entries: [[timestamp_ms, amount, price, direction, id], ...]);
//   this names the parts.

const trades = (body) => {
  const entries = body && body.trades && Array.isArray(body.trades.entries) ? body.trades.entries : [];
  return entries.filter(Array.isArray).map((e) => ({ ts: Number(e[0]), amount: e[1], price: e[2], direction: e[3], id: e[4] }));
};

module.exports = { trades };
