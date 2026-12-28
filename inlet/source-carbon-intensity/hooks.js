'use strict';
// Code the Carbon Intensity config cannot say on its own.
//
// ciTime writes a time the way the API's paths take it (2024-01-01T00:00Z,
// to the minute, in UTC). ciFactors turns the factors answer,
// { data: [{ Biomass: 120, Coal: 937 }] }, into one row per fuel.

const ciTime = (t) => {
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : `${d.toISOString().slice(0, 16)}Z`;
};

const ciFactors = (body) => {
  const first = body && Array.isArray(body.data) ? body.data[0] : null;
  return first && typeof first === 'object' ? Object.entries(first).filter(([, v]) => typeof v === 'number').map(([fuel, v]) => ({ fuel, grams_per_kwh: v })) : [];
};

module.exports = { ciTime, ciFactors };
