'use strict';
// Recorded Riksbank SWEA answers for the tests, written by hand in the shape
// of the SWEA API documentation (developer.api.riksbank.se); NOT captured
// from the real service. Every rate in it is made up.
//
// /swea/v1/Series lists every series; /swea/v1/Observations/{id}/{from}/{to}
// gives [{ date, value }] for the banking days between two dates, and
// /swea/v1/Observations/Latest/{id} the last one. An unknown series is a 404.

const ORIGIN = 'https://api.riksbank.se';
const D = 86400000;

const createRiksbankApi = (todayMs) => {
  const BASE = { SECBREPOEFF: 2.5, SEKEURPMI: 11.3, SEKUSDPMI: 10.4 };
  let last = todayMs;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const banking = (t) => { const w = new Date(t).getUTCDay(); return w !== 0 && w !== 6; };
  const value = (id, t) => Math.round((BASE[id] + ((t / D) % 30) / 1000) * 10000) / 10000;
  const notFound = (id) => ({ status: 404, json: { type: 'about:blank', title: `Series ${id} not found`, status: 404 } });
  const handler = (req) => {
    if (req.path === '/swea/v1/Series') return { json: Object.keys(BASE).concat(['SECBDISCOUNT']).map((id, i) => ({ seriesId: id, source: 'Riksbanken', shortDescription: id === 'SECBREPOEFF' ? 'Policy rate' : `${id.slice(3, 6)}/SEK`, midDescription: `${id} mid`, longDescription: `${id} long description`, groupId: i < 1 ? 2 : 130, observationMaxDate: day(last), observationMinDate: '1994-06-01', seriesClosed: id === 'SECBDISCOUNT' })) };
    let m = req.path.match(/^\/swea\/v1\/Observations\/Latest\/([^/]+)$/);
    if (m) {
      if (!BASE[m[1]]) return notFound(m[1]);
      let t = last; while (!banking(t)) t -= D;
      return { json: { date: day(t), value: value(m[1], t) } };
    }
    m = req.path.match(/^\/swea\/v1\/Observations\/([^/]+)\/(\d{4}-\d\d-\d\d)\/(\d{4}-\d\d-\d\d)$/);
    if (!m) return { status: 404, json: { title: 'Not found', status: 404 } };
    if (!BASE[m[1]]) return notFound(m[1]);
    const out = [];
    for (let t = Date.parse(m[2]); t <= Math.min(Date.parse(m[3]), last); t += D) if (banking(t)) out.push({ date: day(t), value: value(m[1], t) });
    return { json: out };
  };
  const advance = () => { last += 7 * D; };
  return { handler, advance, banking };
};

module.exports = { createRiksbankApi, ORIGIN };
