'use strict';
// Code the DPLA config cannot say on its own.
//
// DPLA's metadata fields hold one value or a list of them (a title can be
// text or a list of texts, a date an object or a list of objects). dplaOne
// gives the first value; dplaList always gives a list.

const dplaList = (v) => (v === undefined || v === null || v === '' ? [] : Array.isArray(v) ? v : [v]);
const dplaOne = (v) => { const l = dplaList(v); return l.length ? l[0] : null; };

module.exports = { dplaOne, dplaList };
