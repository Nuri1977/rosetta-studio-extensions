'use strict';
// Recorded NOAA Climate Data Online answers for the tests, written by hand in
// the shape of the CDO web services v2 documentation
// (www.ncdc.noaa.gov/cdo-web/webservices/v2); NOT captured from the real
// service. Every station and value in it is made up.
//
// Answers are { metadata: { resultset: { offset, count, limit } }, results:
// [...] }, offset counting from 1, limit at most 1000; an empty answer is {}.
// The token goes in a token header. /data takes stationid and datatypeid
// more than once and at most a year between startdate and enddate.

const ORIGIN = 'https://www.ncei.noaa.gov';
const DAY = 86400000;
const TOKEN = 'SampleTokenAbCdEfGhIjKlMnOpQrSt';
const STATIONS = ['GHCND:MKM00013588', 'GHCND:MKM00013586', 'GHCND:ALM00013615'];

const createNoaaCdoApi = (today) => {
  let last = today - 2 * DAY;
  const iso = (t) => `${new Date(t).toISOString().slice(0, 10)}T00:00:00`;
  const page = (req, list) => {
    const limit = Number(req.query.get('limit') || 25); const offset = Number(req.query.get('offset') || 1);
    if (limit > 1000) return { status: 400, json: { status: '400', message: 'The limit must be at most 1000' } };
    const results = list.slice(offset - 1, offset - 1 + limit);
    return { json: results.length ? { metadata: { resultset: { offset, count: list.length, limit } }, results } : {} };
  };
  const handler = (req) => {
    if (!req.headers.token) return { status: 400, json: { status: '400', message: 'Token parameter is required.' } };
    if (req.headers.token !== TOKEN) return { status: 400, json: { status: '400', message: 'Token parameter is invalid.' } };
    const P = '/cdo-web/api/v2';
    if (req.path === `${P}/datasets`) return page(req, [['GHCND', 'Daily Summaries'], ['GSOM', 'Global Summary of the Month'], ['GSOY', 'Global Summary of the Year']].map(([id, name], k) => ({ uid: `gov.noaa.ncdc:C0000${k}`, mindate: '1763-01-01', maxdate: iso(last).slice(0, 10), name, datacoverage: 1, id })));
    if (req.path === `${P}/stations`) {
      const loc = req.query.get('locationid'); const ids = req.query.getAll('stationid');
      let list = Array.from({ length: 1200 }, (_, k) => ({ elevation: 240 + k, mindate: '1951-01-01', maxdate: iso(last).slice(0, 10), latitude: 41.9, name: `SAMPLE STATION ${k}, MK`, datacoverage: 0.9, id: k < 2 ? STATIONS[k] : `GHCND:MKSAMPLE${String(k).padStart(4, '0')}`, elevationUnit: 'METERS', longitude: 21.4 }));
      if (ids.length) list = list.filter((s) => ids.includes(s.id));
      else if (loc !== 'FIPS:MK') list = [];
      return page(req, list);
    }
    if (req.path === `${P}/data`) {
      const a = Date.parse(`${req.query.get('startdate')}T00:00:00Z`); const b = Date.parse(`${req.query.get('enddate')}T00:00:00Z`);
      if (Number.isNaN(a) || Number.isNaN(b) || b < a) return { status: 400, json: { status: '400', message: 'The startdate and enddate must be valid dates.' } };
      if (b - a > 366 * DAY) return { status: 400, json: { status: '400', message: 'The date range must be less than 1 year.' } };
      const ids = req.query.getAll('stationid'); const types = req.query.getAll('datatypeid');
      const list = [];
      for (let t = a; t <= Math.min(b, last); t += DAY) for (const s of STATIONS.filter((x) => ids.includes(x))) for (const d of ['PRCP', 'SNOW', 'TMAX', 'TMIN'].filter((x) => !types.length || types.includes(x))) list.push({ date: iso(t), datatype: d, station: s, attributes: ',,S,', value: d === 'TMAX' ? 12.5 : d === 'TMIN' ? 2.5 : (t / DAY) % 4 });
      return page(req, list);
    }
    return { status: 404, json: { status: '404', message: 'Not found' } };
  };
  const advance = () => { last += DAY; };
  return { handler, advance };
};

module.exports = { createNoaaCdoApi, ORIGIN, DAY, TOKEN, STATIONS };
