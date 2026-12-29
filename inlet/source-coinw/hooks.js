'use strict';
// Code the CoinW config cannot say on its own.
//
// - keyed(body): the ticker and currency answers key each entry by its name
//   ({ code, data: { BTC_USDT: {...}, ... } }); this turns them into a list
//   with the name as key.

const keyed = (body) => {
  const d = body && body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data : {};
  return Object.entries(d).map(([key, v]) => ({ ...(v && typeof v === 'object' ? v : {}), key }));
};

module.exports = { keyed };
