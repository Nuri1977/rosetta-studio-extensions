'use strict';
// Code the Norges Bank config cannot say on its own.
//
// - sdmx: the SDMX-JSON data answer keeps each series under a key of
//   dimension positions ("0:1:0:0") and each observation under a time
//   position ("12": ["11.23"]); the ids those positions stand for are in
//   structure.dimensions and structure.attributes. This turns the answer
//   into one record per series and period, with the series key, the
//   dimension and attribute ids by name, the period and the value.

const sdmx = (body) => {
  const data = (body && body.data) || {};
  const structure = data.structure || (body && body.structure) || {};
  const dims = (structure.dimensions && structure.dimensions.series) || [];
  const time = ((structure.dimensions && structure.dimensions.observation) || [])[0] || { values: [] };
  const attrs = (structure.attributes && structure.attributes.series) || [];
  const out = [];
  for (const set of data.dataSets || []) {
    for (const [key, series] of Object.entries(set.series || {})) {
      const pos = key.split(':').map(Number);
      const dimensions = {};
      dims.forEach((d, i) => { const v = (d.values || [])[pos[i]]; dimensions[d.id] = v ? v.id : null; });
      const attributes = {};
      attrs.forEach((a, i) => { const at = (series.attributes || [])[i]; const v = at === null || at === undefined ? null : (a.values || [])[at]; attributes[a.id] = v ? v.id : null; });
      const seriesKey = dims.map((d) => dimensions[d.id]).join('.');
      for (const [t, obs] of Object.entries(series.observations || {})) {
        const p = time.values[Number(t)] || {};
        const raw = Array.isArray(obs) ? obs[0] : obs;
        out.push({ series_key: seriesKey, dimensions, attributes, time_period: p.id, period_start: String(p.start || p.id || '').slice(0, 10), value: raw === null || raw === undefined || raw === '' || raw === 'NaN' ? null : Number(raw) });
      }
    }
  }
  return out;
};

module.exports = { sdmx };
