'use strict';
// Code the Electricity Maps config cannot say on its own.
//
// - zones: /v3/zones answers an object keyed by zone code,
//   { "DE": { zoneName, countryName, access } }, and the code is only the
//   key. This turns it into one record per zone with the code on it.

const zones = (body) => Object.entries(body && typeof body === 'object' && !Array.isArray(body) ? body : {}).map(([zone, z]) => ({ zone, ...(z && typeof z === 'object' ? z : {}) }));

module.exports = { zones };
