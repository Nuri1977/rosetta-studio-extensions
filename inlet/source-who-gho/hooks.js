'use strict';
// Code the WHO Global Health Observatory config cannot say on its own.
//
// ghoFilter builds the OData $filter from the settings, like
// (SpatialDim eq 'MKD' or SpatialDim eq 'ALB') and TimeDim ge 2015, or null
// for no filter. Codes are checked by the config's assert before this runs.

const ghoFilter = (config = {}) => {
  const parts = [];
  const codes = String(config.countries || '').replace(/\s/g, '').toUpperCase().split(',').filter((c) => /^[A-Z]{3}$/.test(c));
  if (codes.length) parts.push(`(${codes.map((c) => `SpatialDim eq '${c}'`).join(' or ')})`);
  const year = Number(config.from_year);
  if (Number.isInteger(year) && year > 0) parts.push(`TimeDim ge ${year}`);
  return parts.length ? parts.join(' and ') : null;
};

module.exports = { ghoFilter };
