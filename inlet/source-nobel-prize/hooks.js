'use strict';
// Code the Nobel Prize config cannot say on its own: npCode gives the short
// category code (che, eco, lit, pea, phy, med) of a category's English name,
// since a prize is known by its year and category and the API only gives the
// name in its answers.

const CODES = { chemistry: 'che', 'economic sciences': 'eco', literature: 'lit', peace: 'pea', physics: 'phy', 'physiology or medicine': 'med', medicine: 'med' };

const npCode = (name) => CODES[String(name ?? '').trim().toLowerCase()] ?? String(name ?? '').trim().toLowerCase();

module.exports = { npCode };
