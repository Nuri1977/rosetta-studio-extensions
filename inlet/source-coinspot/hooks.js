'use strict';
// Code the CoinSpot config cannot say on its own.
//
// - prices(body): the latest answer keys the prices by coin under prices
//   ({ "prices": { "btc": { "bid", "ask", "last" } } }); this turns them into
//   a list of records, with the coin as `key`.
// - completed(body): the completed orders answer gives buys and sells in two
//   lists (buyorders, sellorders); this puts them in one list with `side`.

const prices = (body) => {
  const p = body && body.prices;
  return p && typeof p === 'object' ? Object.entries(p).map(([key, v]) => ({ key, ...(v && typeof v === 'object' ? v : {}) })) : [];
};
const completed = (body) => {
  if (!body || typeof body !== 'object') return [];
  const list = (name, side) => (Array.isArray(body[name]) ? body[name].map((o) => ({ side, ...o })) : []);
  return [...list('buyorders', 'buy'), ...list('sellorders', 'sell')];
};

module.exports = { prices, completed };
