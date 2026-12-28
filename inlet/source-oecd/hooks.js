'use strict';
// Code the OECD Data Explorer config cannot say on its own.
//
// The OECD answers in SDMX-JSON (format=jsondata, with
// dimensionAtObservation=AllDimensions): each observation is keyed by the
// positions of all its dimension values ("0:2:0:1:5": [value, attribute
// positions...]), and structure.dimensions.observation names each position.
// - oecdObservations: one record for each observation, with its dimensions
//   by id, its series key (the codes other than the time, joined by dots),
//   its period and the common attributes (unit, multiplier, status).
// - oecdCodes: one record for each code of each dimension in the answer,
//   with its label, so codes can be read as names.

const root = (body) => (body && body.data && body.data.structure ? body.data : body) || {};
const flowOf = (scope) => String((scope && scope.slice && scope.slice.value) || '').split('/')[0];
const valueAt = (def, i) => (i === null || i === undefined || !def || !def.values || !def.values[i] ? null : def.values[i].id ?? null);
const label = (v) => (v && (typeof v.name === 'string' ? v.name : v.names && (v.names.en || Object.values(v.names)[0]))) || null;

const oecdObservations = (body, scope) => {
  const b = root(body);
  const dims = (b.structure && b.structure.dimensions && b.structure.dimensions.observation) || [];
  const obsAttrs = (b.structure && b.structure.attributes && b.structure.attributes.observation) || [];
  const timeAt = dims.findIndex((d) => d.id === 'TIME_PERIOD' || d.role === 'time');
  const flow = flowOf(scope);
  const out = [];
  for (const set of b.dataSets || []) {
    for (const [pos, obs] of Object.entries(set.observations || {})) {
      const ids = pos.split(':').map(Number);
      const dimensions = Object.fromEntries(dims.map((d, k) => [d.id, valueAt(d, ids[k])]));
      const t = timeAt < 0 ? {} : (dims[timeAt].values || [])[ids[timeAt]] || {};
      const list = Array.isArray(obs) ? obs : [obs];
      const attributes = {};
      obsAttrs.forEach((a, k) => { const v = valueAt(a, list[k + 1]); if (v !== null) attributes[a.id] = v; });
      out.push({ dataflow: flow, series_key: dims.filter((d, k) => k !== timeAt).map((d) => dimensions[d.id]).join('.'), period: t.id ?? null, period_start: t.start ? String(t.start).slice(0, 10) : null, value: list[0] === null || list[0] === undefined ? null : Number(list[0]), dimensions, unit_measure: attributes.UNIT_MEASURE ?? null, unit_mult: attributes.UNIT_MULT ?? null, obs_status: attributes.OBS_STATUS ?? null, attributes });
    }
  }
  return out;
};

const oecdCodes = (body, scope) => {
  const b = root(body);
  const dims = (b.structure && b.structure.dimensions && b.structure.dimensions.observation) || [];
  const flow = flowOf(scope);
  return dims.filter((d) => d.id !== 'TIME_PERIOD' && d.role !== 'time').flatMap((d) => (d.values || []).map((v) => ({ dataflow: flow, dimension: d.id, dimension_name: label(d), position: d.keyPosition ?? null, code: v.id, label: label(v) })));
};

module.exports = { oecdObservations, oecdCodes };
