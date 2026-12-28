'use strict';
// Code the Nager.Date config cannot say on its own.
//
// Nager.Date gives holidays and long weekends one country and one year a
// request, so ndSlices makes the list of { country, year } pairs to read.
// ndCountriesOk says whether the countries are written as two-letter codes.

const ndCountriesOk = (list) => Array.isArray(list) && list.length > 0 && list.every((c) => /^[A-Z]{2}$/.test(String(c)));

const ndSlices = (countries, first, last) => {
  const out = [];
  for (const country of countries || []) for (let year = Number(first); year <= Number(last); year += 1) out.push({ country, year });
  return out;
};

module.exports = { ndSlices, ndCountriesOk };
