'use strict';
// Code the YoBit config cannot say on its own. YoBit's answers are objects
// keyed by pair ({ "btc_usd": ... }), not lists.
//
// - byKey(body): { pair: {...} } as a list of records, with the pair as `key`.
// - pairs(body): the pairs inside the info answer ({ server_time, pairs }).
// - trades(body): the trades of the one pair asked for ({ pair: [...] }).

const byKey = (body) => (body && typeof body === 'object' && !Array.isArray(body) ? Object.entries(body).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v)).map(([key, v]) => ({ key, ...v })) : []);
const pairs = (body) => byKey(body && body.pairs);
const trades = (body) => (body && typeof body === 'object' ? Object.values(body).filter(Array.isArray).flat() : []);

module.exports = { byKey, pairs, trades };
