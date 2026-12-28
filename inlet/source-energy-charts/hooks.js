'use strict';
// Code the Energy-Charts config cannot say on its own.
//
// Energy-Charts answers with columns, not rows: a list of times
// (unix_seconds, or time for capacity) and, for each kind of generation, a
// list of values in the same order. These hooks make one record of each
// time and kind (energyPower, energyInstalled) or of each time (energyPrices),
// leaving out empty values.

const num = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));
const types = (body) => (body && Array.isArray(body.production_types) ? body.production_types : []);

const energyPower = (body, scope) => {
  const times = (body && body.unix_seconds) || [];
  const country = scope && scope.vars ? scope.vars.country : null;
  const out = [];
  for (const t of types(body)) {
    (t.data || []).forEach((v, i) => { if (num(v) !== null && times[i] !== undefined) out.push({ country, time: Number(times[i]), production_type: t.name, power_mw: num(v) }); });
  }
  return out;
};

const energyPrices = (body, scope) => {
  const times = (body && body.unix_seconds) || [];
  const zone = scope && scope.slice ? scope.slice.value : null;
  return ((body && body.price) || []).map((v, i) => ({ bidding_zone: zone, time: Number(times[i]), price: num(v), unit: body.unit || null })).filter((r) => r.price !== null && !Number.isNaN(r.time));
};

const energyInstalled = (body, scope) => {
  const times = (body && body.time) || [];
  const country = scope && scope.vars ? scope.vars.country : null;
  const out = [];
  for (const t of types(body)) {
    (t.data || []).forEach((v, i) => { if (num(v) !== null && times[i] !== undefined) out.push({ country, year: String(times[i]), production_type: t.name, installed_gw: num(v), last_update: body.last_update ?? null }); });
  }
  return out;
};

module.exports = { energyPower, energyPrices, energyInstalled };
