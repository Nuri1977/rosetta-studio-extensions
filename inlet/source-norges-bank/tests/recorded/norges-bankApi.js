'use strict';
// Recorded Norges Bank answers for the tests, written by hand in the shape of
// the Norges Bank SDMX API documentation (app.norges-bank.no/query and the
// SDMX-JSON data message); NOT captured from the real service. Every rate in
// it is made up.
//
// /api/dataflow/all/all/latest lists the dataflows; /api/data/{flow}/{key}
// with format=sdmx-json, startPeriod and lastNObservations gives the series
// as SDMX-JSON, observations keyed by time position. A key with no data is a
// 404 with an errors list.

const ORIGIN = 'https://data.norges-bank.no';
const D = 86400000;

const createNorgesBankApi = (todayMs) => {
  const EXR = { USD: 10.6, EUR: 11.6, SEK: 1.0 };
  const IR = { 'KPRA.SD.R': 4.0, 'NOWA.ON.R': 4.2 };
  let last = todayMs;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const banking = (t) => { const w = new Date(t).getUTCDay(); return w !== 0 && w !== 6; };
  const none = { status: 404, json: { errors: [{ code: 100, message: 'No Results Found' }] } };
  const message = (dimList, attrList, seriesList, from, lastN) => {
    let days = [];
    for (let t = Date.parse(from); t <= last; t += D) if (banking(t)) days.push(t);
    if (lastN) days = days.slice(-lastN);
    const series = {};
    seriesList.forEach(({ pos, base }) => {
      const observations = {};
      days.forEach((t, i) => { observations[String(i)] = [String(Math.round((base + ((t / D) % 20) / 100) * 10000) / 10000)]; });
      series[pos.join(':')] = { attributes: [0, 0], observations };
    });
    return { json: { meta: { id: 'rec', prepared: new Date(last).toISOString() }, data: { dataSets: [{ action: 'Information', series }], structure: { name: 'rec', dimensions: { series: dimList, observation: [{ id: 'TIME_PERIOD', name: 'Time period', values: days.map((t) => ({ start: `${day(t)}T00:00:00`, end: `${day(t)}T23:59:59`, id: day(t), name: day(t) })) }] }, attributes: { series: attrList, observation: [] } } } } };
  };
  const handler = (req) => {
    if (req.query.get('format') !== 'sdmx-json') return { status: 406, json: { errors: [{ code: 406, message: 'Not acceptable' }] } };
    if (req.path === '/api/dataflow/all/all/latest') return { json: { data: { dataflows: [
      { id: 'EXR', version: '1.0', agencyID: 'NB', isFinal: false, name: 'Exchange rates', description: 'Exchange rates of NOK' },
      { id: 'IR', version: '1.0', agencyID: 'NB', isFinal: false, name: 'Interest rates', description: 'Policy rate and money market rates' },
      { id: 'GOVT_KEYFIGURES', version: '1.0', agencyID: 'NB', isFinal: false, name: 'Government debt', description: 'Key figures' },
    ] } } };
    const from = req.query.get('startPeriod') || '2000-01-01';
    const lastN = Number(req.query.get('lastNObservations') || 0);
    let m = req.path.match(/^\/api\/data\/EXR\/B\.([A-Z+]+)\.NOK\.SP$/);
    if (m) {
      const cur = m[1].split('+');
      if (cur.some((c) => !EXR[c])) return none;
      const dims = [{ id: 'FREQ', name: 'Frequency', values: [{ id: 'B', name: 'Business' }] }, { id: 'BASE_CUR', name: 'Base currency', values: cur.map((c) => ({ id: c, name: c })) }, { id: 'QUOTE_CUR', name: 'Quote currency', values: [{ id: 'NOK', name: 'Norwegian krone' }] }, { id: 'TENOR', name: 'Tenor', values: [{ id: 'SP', name: 'Spot' }] }];
      const attrs = [{ id: 'DECIMALS', values: [{ id: '4' }] }, { id: 'UNIT_MULT', values: [{ id: cur.includes('SEK') ? '2' : '0' }] }];
      return message(dims, attrs, cur.map((c, i) => ({ pos: [0, i, 0, 0], base: EXR[c] })), from, lastN);
    }
    m = req.path.match(/^\/api\/data\/IR\/B\.([A-Z]+\.[A-Z]+\.R)$/);
    if (m && IR[m[1]]) {
      const [inst, tenor] = m[1].split('.');
      const dims = [{ id: 'FREQ', values: [{ id: 'B' }] }, { id: 'INSTRUMENT_TYPE', values: [{ id: inst }] }, { id: 'TENOR', values: [{ id: tenor }] }, { id: 'UNIT_MEASURE', values: [{ id: 'R' }] }];
      return message(dims, [{ id: 'DECIMALS', values: [{ id: '2' }] }, { id: 'UNIT_MULT', values: [{ id: '0' }] }], [{ pos: [0, 0, 0, 0], base: IR[m[1]] }], from, lastN);
    }
    return none;
  };
  const advance = () => { last += 7 * D; };
  return { handler, advance, banking };
};

module.exports = { createNorgesBankApi, ORIGIN };
