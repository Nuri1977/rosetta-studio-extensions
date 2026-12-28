'use strict';
// Code the ECB Data Portal config cannot say on its own.
//
// The ECB answers in SDMX-JSON (format=jsondata): series are keyed by the
// positions of their dimension values ("0:1:0:0:0") and observations by the
// position of their period ("12": [value, attribute positions...]); the
// names and ids of those positions are in structure.dimensions and
// structure.attributes. These hooks turn that into rows:
// - ecbObservations: one record for each observation of each series.
// - ecbSeries: one record for each series, with its dimensions and
//   attributes (title, unit and so on) by id.
// A series key is the dataflow and the dimension ids joined by dots, as the
// ECB writes it (EXR.D.USD.EUR.SP00.A).

const dims = (body) => {
  const d = (body && body.structure && body.structure.dimensions) || {};
  return { dataset: d.dataset || [], series: d.series || [], observation: d.observation || [] };
};
const attrs = (body) => {
  const a = (body && body.structure && body.structure.attributes) || {};
  return { dataset: a.dataset || [], series: a.series || [], observation: a.observation || [] };
};
const flowOf = (scope) => String((scope && scope.slice && scope.slice.value) || '').split('/')[0].toUpperCase();
const valueAt = (def, i) => (i === null || i === undefined || !def || !def.values || !def.values[i] ? null : def.values[i].id ?? def.values[i].name ?? null);

const eachSeries = function* eachSeries(body, scope) {
  const flow = flowOf(scope);
  const d = dims(body);
  const fixed = d.dataset.map((dim) => [dim.id, valueAt(dim, 0)]);
  const sets = (body && body.dataSets) || [];
  for (const set of sets) {
    for (const [pos, series] of Object.entries(set.series || {})) {
      const ids = pos.split(':').map(Number);
      const named = [...fixed, ...d.series.map((dim, k) => [dim.id, valueAt(dim, ids[k])])];
      const order = [...d.dataset, ...d.series].sort((x, y) => (x.keyPosition ?? 0) - (y.keyPosition ?? 0)).map((dim) => dim.id);
      const byId = Object.fromEntries(named);
      const key = [flow, ...order.map((id) => byId[id])].join('.');
      yield { key, flow, dimensions: byId, series };
    }
  }
};

const ecbObservations = (body, scope) => {
  const d = dims(body); const a = attrs(body);
  const time = d.observation[0] || { values: [] };
  const status = a.observation.findIndex((x) => x.id === 'OBS_STATUS');
  const conf = a.observation.findIndex((x) => x.id === 'OBS_CONF');
  const out = [];
  for (const { key, flow, series } of eachSeries(body, scope)) {
    for (const [i, obs] of Object.entries(series.observations || {})) {
      const t = time.values[Number(i)] || {};
      const list = Array.isArray(obs) ? obs : [obs];
      out.push({ series_key: key, dataflow: flow, period: t.id ?? t.name ?? String(i), period_start: t.start ? String(t.start).slice(0, 10) : null, value: list[0] === null || list[0] === undefined ? null : Number(list[0]), obs_status: status < 0 ? null : valueAt(a.observation[status], list[status + 1]), obs_conf: conf < 0 ? null : valueAt(a.observation[conf], list[conf + 1]) });
    }
  }
  return out;
};

const ecbSeries = (body, scope) => {
  const d = dims(body); const a = attrs(body);
  const time = d.observation[0] || { values: [] };
  const out = [];
  for (const { key, flow, dimensions, series } of eachSeries(body, scope)) {
    const at = {};
    a.series.forEach((def, k) => { const v = valueAt(def, (series.attributes || [])[k]); if (v !== null) at[def.id] = v; });
    const periods = Object.keys(series.observations || {}).map(Number).sort((x, y) => x - y).map((i) => (time.values[i] || {}).id);
    out.push({ series_key: key, dataflow: flow, dimensions, title: at.TITLE ?? null, title_complement: at.TITLE_COMPL ?? null, unit: at.UNIT ?? null, unit_mult: at.UNIT_MULT ?? null, decimals: at.DECIMALS !== undefined ? Number(at.DECIMALS) : null, collection: at.COLLECTION ?? null, source_agency: at.SOURCE_AGENCY ?? null, attributes: at, observations: periods.length, first_period: periods[0] ?? null, last_period: periods[periods.length - 1] ?? null });
  }
  return out;
};

module.exports = { ecbObservations, ecbSeries };
