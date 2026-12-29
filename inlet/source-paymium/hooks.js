'use strict';
// Code the Paymium config cannot say on its own.
//
// - depth(body): the order book answer is { bids: [...], asks: [...] }; this
//   puts both in one list, with the side as `side`.

const depth = (body) => ['bids', 'asks'].flatMap((k) => (body && Array.isArray(body[k]) ? body[k].map((r) => ({ side: k === 'bids' ? 'bid' : 'ask', ...r })) : []));

module.exports = { depth };
