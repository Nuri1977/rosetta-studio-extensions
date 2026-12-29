'use strict';
// Code the EIA config cannot say on its own.
//
// An EIA data row holds the period, the facet fields of its dataset (stateid,
// sectorName ... they differ from dataset to dataset), the asked data columns
// (often as text) and a "<column>-units" field for each. eiaRows keeps the
// period, puts the data columns (as numbers) and units and the facet fields
// in JSON columns, takes the first data column as `value`, and makes a key
// from the dataset, period and facets. eiaColumns turns the dataset's data
// column list (an object) into rows.

const num = (v) => (v === null || v === undefined || v === '' ? null : Number.isFinite(Number(v)) ? Number(v) : null);
const asked = (scope) => String((scope && scope.config && scope.config.data_columns) || 'value').split(',').map((s) => s.trim()).filter(Boolean);

const eiaRows = (body, scope) => {
  const rows = body && body.response && Array.isArray(body.response.data) ? body.response.data : [];
  const want = asked(scope);
  const vars = (scope && scope.vars) || {};
  return rows.map((r) => {
    const values = {}; const units = {}; const facets = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === 'period') continue; // eslint-disable-line no-continue
      if (want.includes(k)) values[k] = num(v);
      else if (k.endsWith('-units') && want.includes(k.slice(0, -6))) units[k.slice(0, -6)] = v;
      else facets[k] = v;
    }
    const key = [vars.route, vars.freq, r.period, ...Object.keys(facets).sort().map((k) => `${k}=${facets[k]}`)].join('|');
    return { row_key: key, route: vars.route, frequency: vars.freq, period: r.period, value: values[want[0]] ?? null, values, units, facets };
  });
};

const eiaColumns = (body) => Object.entries((body && body.response && body.response.data) || {}).map(([id, c]) => ({ id, alias: c && c.alias, units: c && c.units }));

module.exports = { eiaRows, eiaColumns };
