'use strict';
// Recorded ECB Data Portal answers for the tests, written by hand in the
// shape of the ECB Data Portal API documentation (data.ecb.europa.eu, help,
// API) and SDMX-JSON 1.0; NOT captured from the real service. Every figure
// in it is made up.
//
// /service/data/{flow}/{key}?format=jsondata&startPeriod= is
// { header, dataSets: [{ series: { "0:0:0:0:0": { attributes: [...],
// observations: { "0": [value, status position, ...] } } } }], structure:
// { dimensions: { dataset, series: [{ id, keyPosition, values }],
// observation: [{ id: 'TIME_PERIOD', values: [{ id, start, end }] }] },
// attributes: { series, observation } } }. A key joins values with + and
// leaves a part empty for every value. No data is a 404 with the text
// "No results found."; a bad key is a 400. No auth.

const ORIGIN = 'https://data-api.ecb.europa.eu';
const DAY = 86400000;

const createEcbApi = (today) => {
  let days = 30; // daily rates up to today minus 1
  const dayIds = () => Array.from({ length: days }, (_, k) => new Date(today - (days - k) * DAY).toISOString().slice(0, 10));
  const months = Array.from({ length: 24 }, (_, k) => { const d = new Date(Date.UTC(2025, k, 1)); return d.toISOString().slice(0, 7); });
  const exr = { FREQ: ['D'], CURRENCY: ['USD', 'GBP', 'CHF'], CURRENCY_DENOM: ['EUR'], EXR_TYPE: ['SP00'], EXR_SUFFIX: ['A'] };
  const icp = { FREQ: ['M'], REF_AREA: ['U2'], ADJUSTMENT: ['N'], ICP_ITEM: ['000000'], STS_INSTITUTION: ['4'], ICP_SUFFIX: ['ANR'] };
  const FLOWS = { EXR: { dims: exr, times: dayIds, title: (k) => `${k[1]}/Euro`, unit: (k) => k[1], base: [1.05, 0.83, 0.94] }, ICP: { dims: icp, times: () => months, title: () => 'HICP - Overall index', unit: () => 'PCCH', base: [2.4] } };
  const handler = (req) => {
    const m = /^\/service\/data\/([A-Z0-9_]+)\/([A-Za-z0-9_.+]*)$/.exec(req.path);
    if (!m || !FLOWS[m[1]]) return { status: 404, text: 'No results found.' };
    if (req.query.get('format') !== 'jsondata') return { status: 406, text: 'test expects format=jsondata' };
    const f = FLOWS[m[1]]; const names = Object.keys(f.dims);
    const parts = m[2].split('.');
    if (parts.length !== names.length) return { status: 400, text: 'Syntax error: wrong number of dimensions in the key' };
    const picks = names.map((n, i) => (parts[i] ? parts[i].split('+') : f.dims[n]));
    if (picks.some((p, i) => p.some((v) => !f.dims[names[i]].includes(v)))) return { status: 404, text: 'No results found.' };
    let times = f.times();
    const from = req.query.get('startPeriod');
    const keep = times.map((t, i) => [t, i]).filter(([t]) => !from || t >= from);
    const lastN = Number(req.query.get('lastNObservations') || 0);
    const used = lastN ? keep.slice(-lastN) : keep;
    if (!used.length) return { status: 404, text: 'No results found.' };
    times = used.map(([t]) => t);
    const series = {};
    const combos = picks.reduce((acc, p) => acc.flatMap((c) => p.map((v) => [...c, v])), [[]]);
    combos.forEach((combo) => {
      const pos = combo.map((v, i) => f.dims[names[i]].indexOf(v));
      const ci = f.dims[names[1]].indexOf(combo[1]);
      series[pos.join(':')] = { attributes: [ci, ci, 0, 0], observations: Object.fromEntries(times.map((t, i) => [String(i), [Number((f.base[ci] + i / 1000).toFixed(4)), i === times.length - 1 ? 1 : 0, 0]])) };
    });
    const valuesOf = (n) => f.dims[n].map((id) => ({ id, name: `${n} ${id}` }));
    const second = f.dims[names[1]];
    return { json: {
      header: { id: 'sample', test: false, prepared: new Date().toISOString(), sender: { id: 'ECB.DISS' } },
      dataSets: [{ action: 'Replace', validFrom: new Date().toISOString(), series }],
      structure: {
        links: [], name: m[1],
        dimensions: { dataset: [], series: names.map((n, i) => ({ id: n, name: n, keyPosition: i, values: valuesOf(n) })), observation: [{ id: 'TIME_PERIOD', name: 'Time period', role: 'time', values: times.map((t) => ({ id: t, name: t, start: `${t.length === 7 ? `${t}-01` : t}T00:00:00.000+01:00`, end: `${t}T23:59:59.999+01:00` })) }] },
        attributes: { dataset: [], series: [{ id: 'TITLE', name: 'Title', values: second.map((v) => ({ name: f.title([null, v]) })) }, { id: 'UNIT', name: 'Unit', values: second.map((v) => ({ id: f.unit([null, v]), name: f.unit([null, v]) })) }, { id: 'DECIMALS', name: 'Decimals', values: [{ id: '4', name: 'Four' }] }, { id: 'COLLECTION', name: 'Collection', values: [{ id: 'A', name: 'Average of observations through period' }] }], observation: [{ id: 'OBS_STATUS', name: 'Observation status', values: [{ id: 'A', name: 'Normal value' }, { id: 'P', name: 'Provisional value' }] }, { id: 'OBS_CONF', name: 'Observation confidentiality', values: [{ id: 'F', name: 'Free' }] }] },
      },
    } };
  };
  const advance = () => { days += 1; };
  return { handler, advance };
};

module.exports = { createEcbApi, ORIGIN };
