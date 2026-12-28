'use strict';
// Code the Internet Archive config cannot say on its own.
//
// An item's metadata field is text when it has one value and a list when it
// has more (title, creator, subject...). iaOne gives the first value as
// text; iaList always gives a list.

const iaList = (v) => (v === undefined || v === null || v === '' ? [] : Array.isArray(v) ? v : [v]);
const iaOne = (v) => { const l = iaList(v); return l.length ? String(l[0]) : null; };

module.exports = { iaOne, iaList };
