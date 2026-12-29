'use strict';
// Code the Mercado Bitcoin config cannot say on its own. The symbols and
// candles answers are columns, not rows ({ "symbol": [...], "currency": [...] }
// or { "t": [...], "o": [...] }); columns(body) turns them into one record per
// position.

const columns = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return [];
  const keys = Object.keys(body).filter((k) => Array.isArray(body[k]));
  const n = Math.max(0, ...keys.map((k) => body[k].length));
  return Array.from({ length: n }, (_, i) => Object.fromEntries(keys.map((k) => [k, body[k][i]])));
};

module.exports = { columns };
