'use strict';
// Code the BtcBox config cannot say on its own.
//
// - depth(body): the order book answer is { asks: [[price, amount], ...],
//   bids: [...] }; this puts both in one list of { side, price, amount }.

const depth = (body) => ['bids', 'asks'].flatMap((k) => (body && Array.isArray(body[k]) ? body[k].filter(Array.isArray).map((r) => ({ side: k === 'bids' ? 'bid' : 'ask', price: r[0], amount: r[1] })) : []));

module.exports = { depth };
