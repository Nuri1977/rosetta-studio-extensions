'use strict';
// Code the dYdX config cannot say on its own.
//
// - markets(body): the perpetualMarkets answer keys each market by its ticker
//   ({ markets: { 'BTC-USD': {...}, ... } }); this turns it into a list.

const markets = (body) => {
  const m = body && body.markets && typeof body.markets === 'object' ? body.markets : {};
  return Object.entries(m).map(([ticker, v]) => ({ ticker, ...v }));
};

module.exports = { markets };
