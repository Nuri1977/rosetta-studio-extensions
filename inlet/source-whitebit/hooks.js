'use strict';
// Code the WhiteBIT config cannot say on its own.
//
// - byKey(body): the ticker and assets answers are objects keyed by market or
//   asset ({ "BTC_USDT": { ... } }), not lists; this turns one into a list of
//   records, with the key as `key`.

const byKey = (body) => (body && typeof body === 'object' && !Array.isArray(body) ? Object.entries(body).map(([key, v]) => ({ key, ...(v && typeof v === 'object' ? v : { value: v }) })) : []);

module.exports = { byKey };
