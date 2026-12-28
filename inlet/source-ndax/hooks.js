'use strict';
// Code the NDAX config cannot say on its own.
//
// - byKey(body): the ticker answer is an object keyed by market
//   ({ "BTC_CAD": { ... } }), not a list; this turns it into a list of
//   records, with the key as `key`.

const byKey = (body) => (body && typeof body === 'object' && !Array.isArray(body) ? Object.entries(body).map(([key, v]) => ({ key, ...(v && typeof v === 'object' ? v : { value: v }) })) : []);

module.exports = { byKey };
