'use strict';
// Code the Coinlore config cannot say on its own.
//
// - exchanges(body): /api/exchanges/ answers with an object keyed by exchange
//   id ({ "5": { id, name, ... }, ... }) instead of a list; this gives its values.

const exchanges = (body) => ((body && typeof body === 'object' && !Array.isArray(body)) ? Object.values(body).filter((e) => e && typeof e === 'object') : []);

module.exports = { exchanges };
