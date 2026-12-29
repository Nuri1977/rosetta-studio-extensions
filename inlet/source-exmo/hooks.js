'use strict';
// Code the EXMO config cannot say on its own. Several EXMO answers are maps
// keyed by the pair ({ "BTC_USD": {...} }); these turn them into records.
//
// - byPair(body): { BTC_USD: {...} } -> [{ pair: 'BTC_USD', ... }]
// - tradesByPair(body): { BTC_USD: [{...}] } -> [{ pair: 'BTC_USD', ... }]

const isMap = (b) => b && typeof b === 'object' && !Array.isArray(b) && !('error' in b && Object.keys(b).length <= 2 && typeof b.error === 'string');
const byPair = (body) => (isMap(body) ? Object.entries(body).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v)).map(([pair, v]) => ({ pair, ...v })) : []);
const tradesByPair = (body) => (isMap(body) ? Object.entries(body).filter(([, v]) => Array.isArray(v)).flatMap(([pair, list]) => list.map((t) => ({ pair, ...t }))) : []);

module.exports = { byPair, tradesByPair };
