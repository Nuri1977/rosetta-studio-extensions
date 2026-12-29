'use strict';
// Recorded ECOS Open API answers for the tests, written by hand in the shape
// of the ECOS Open API documentation (ecos.bok.or.kr/api); NOT captured from
// the real service. Every value in it is made up.
//
// /{Service}/{key}/json/{lang}/{from}/{to}/... answers HTTP 200 with
// { Service: { list_total_count, row } } or { RESULT: { CODE, MESSAGE } }:
// INFO-100 for a bad key, INFO-200 for no data.

const ORIGIN = 'https://ecos.bok.or.kr';
const D = 86400000;
const KEY = 'TESTKEY';

const createEcosApi = (startMs, days) => {
  let last = startMs + (days - 1) * D;
  const R = (CODE, MESSAGE) => ({ json: { RESULT: { CODE, MESSAGE } } });
  const page = (svc, all, a, b) => (all.length ? { json: { [svc]: { list_total_count: all.length, row: all.slice(a - 1, b) } } } : R('INFO-200', 'No data found.'));
  const ymd = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  const tables = Array.from({ length: 1234 }, (_, i) => ({ P_STAT_CODE: i < 10 ? '*' : `P${i % 10}`, STAT_CODE: `${String(100 + i).padStart(3, '0')}Y001`, STAT_NAME: `Table ${i}`, CYCLE: i % 2 ? 'M' : 'D', SRCH_YN: 'Y', ORG_NAME: 'Bank of Korea' }));
  const handler = (req) => {
    const [, , svc, key, type, , from, to, stat, cycle, a, b, item] = req.path.split('/');
    if (key !== KEY) return R('INFO-100', 'The authentication key is not valid.');
    if (type !== 'json') return R('ERROR-101', 'Bad file type.');
    const f = Number(from); const t = Number(to);
    if (t - f >= 100000) return R('ERROR-301', 'Too many rows requested.');
    if (svc === 'StatisticTableList') return page(svc, tables, f, t);
    if (svc === 'KeyStatisticList') return page(svc, Array.from({ length: 100 }, (_, i) => ({ CLASS_NAME: 'Market rates', KEYSTAT_NAME: `Key stat ${i}`, DATA_VALUE: String(3 + i / 100), CYCLE: ymd(last), UNIT_NAME: '%' })), f, t);
    if (svc !== 'StatisticSearch') return R('ERROR-100', 'Unknown service.');
    if (!['722Y001', '901Y009'].includes(stat)) return R('INFO-200', 'No data found.');
    const all = [];
    if (cycle === 'D') {
      for (let d = startMs; d <= last; d += D) { const s = ymd(d); if (s >= a && s <= b) all.push({ STAT_CODE: stat, STAT_NAME: '1.3.1. Base rate', ITEM_CODE1: item, ITEM_NAME1: 'Base rate', ITEM_CODE2: null, ITEM_NAME2: null, UNIT_NAME: '% per annum', WGT: null, TIME: s, DATA_VALUE: (3.5 - ((d / D) % 3) / 4).toFixed(2) }); }
    } else if (cycle === 'M') {
      for (let d = startMs; d <= last; d += D) { const dt = new Date(d); const s = ymd(d).slice(0, 6); if (dt.getUTCDate() === 1 && s >= a && s <= b) all.push({ STAT_CODE: stat, STAT_NAME: '4.2.1. Consumer price index', ITEM_CODE1: item, ITEM_NAME1: 'All items', ITEM_CODE2: null, ITEM_NAME2: null, UNIT_NAME: '2020=100', WGT: '1000', TIME: s, DATA_VALUE: String(113 + dt.getUTCMonth()) }); }
    }
    return page(svc, all, f, t);
  };
  const advance = () => { last += 6 * D; };
  return { handler, advance, KEY };
};

module.exports = { createEcosApi, ORIGIN };
