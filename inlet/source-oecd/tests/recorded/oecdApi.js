'use strict';
// Recorded OECD Data Explorer answers for the tests, written by hand in the
// shape of the OECD Data Explorer API documentation (oecd.org, "API" pages)
// and SDMX-JSON 1.0; NOT captured from the
// real service. Every figure in it is made up.
//
// /public/rest/data/{agency},{flow},{version}/{key} with
// dimensionAtObservation=AllDimensions and format=jsondata answers
// { meta, data: { dataSets: [{ observations }], structure } }, here monthly
// from startPeriod; /public/rest/dataflow/all with an SDMX structure Accept
// header answers { data: { dataflows } }. No data is a 404 with a text answer.

const ORIGIN = 'https://sdmx.oecd.org';
const FLOW = 'OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0';

const createOecdApi = (months) => {
  let n = months;
  const handler = (req) => {
    if (req.path === '/public/rest/dataflow/all') {
      if (!String(req.headers.accept || '').includes('structure+json')) return { status: 406, text: 'Not acceptable' };
      return { json: { meta: { schema: 'sdmx-json-structure' }, data: { dataflows: [
        { id: 'DSD_PRICES@DF_PRICES_ALL', agencyID: 'OECD.SDD.TPS', version: '1.0', isFinal: true, name: 'Consumer price indices (CPIs, HICPs), COICOP 1999', names: { en: 'Consumer price indices (CPIs, HICPs), COICOP 1999' }, description: 'Prices' },
        { id: 'DSD_NAMAIN1@DF_QNA', agencyID: 'OECD.SDD.NAD', version: '1.1', isFinal: true, name: 'Quarterly national accounts', names: { en: 'Quarterly national accounts' } },
      ] } } };
    }
    const m = /^\/public\/rest\/data\/([^/]+)\/(.*)$/.exec(req.path);
    if (!m) return { status: 404, text: 'Not found' };
    if (decodeURIComponent(m[1]) !== FLOW) return { status: 404, text: 'NoRecordsFound' };
    if (req.query.get('format') !== 'jsondata' || req.query.get('dimensionAtObservation') !== 'AllDimensions') return { status: 400, text: 'test expects jsondata and AllDimensions' };
    const areas = decodeURIComponent(m[2]).split('.')[0].split('+');
    const known = ['USA', 'FRA'];
    if (areas.some((a) => !known.includes(a))) return { status: 404, text: 'NoRecordsFound' };
    const first = Number(String(req.query.get('startPeriod') || '2020').slice(0, 4));
    const count = req.query.get('lastNObservations') ? 1 : n;
    const periods = Array.from({ length: count }, (_, i) => { const y = first + Math.floor(i / 12); const mo = String((i % 12) + 1).padStart(2, '0'); return { id: `${y}-${mo}`, name: `${y}-${mo}`, start: `${y}-${mo}-01T00:00:00`, end: `${y}-${mo}-28T23:59:59` }; });
    const dims = [
      { id: 'REF_AREA', name: 'Reference area', keyPosition: 0, values: areas.map((a) => ({ id: a, name: a === 'USA' ? 'United States' : 'France' })) },
      { id: 'FREQ', name: 'Frequency of observation', keyPosition: 1, values: [{ id: 'M', name: 'Monthly' }] },
      { id: 'MEASURE', name: 'Measure', keyPosition: 2, values: [{ id: 'CPI', name: 'Consumer price index' }] },
      { id: 'TIME_PERIOD', name: 'Time period', keyPosition: 3, role: 'TIME_PERIOD', values: periods },
    ];
    const observations = {};
    areas.forEach((a, ai) => periods.forEach((p, pi) => { observations[`${ai}:0:0:${pi}`] = [pi === 3 && ai === 1 ? null : 2 + ai + pi / 100, 0, pi === count - 1 ? 1 : 0]; }));
    return { json: { meta: { schema: 'sdmx-json-data' }, data: { dataSets: [{ action: 'Information', observations }], structure: { name: 'Consumer price indices', dimensions: { dataset: [], series: [], observation: dims }, attributes: { observation: [{ id: 'UNIT_MEASURE', name: 'Unit of measure', values: [{ id: 'PA', name: 'Percent per annum' }] }, { id: 'OBS_STATUS', name: 'Observation status', values: [{ id: 'A', name: 'Normal value' }, { id: 'P', name: 'Provisional value' }] }] } } } } };
  };
  return { handler, advance: () => { n += 1; } };
};

module.exports = { createOecdApi, ORIGIN };
