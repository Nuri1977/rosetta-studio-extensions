'use strict';
// Recorded HKMA Open API answers for the tests, written by hand in the shape
// of the HKMA API documentation (apidocs.hkma.gov.hk); NOT captured from the
// real service. Every rate and figure in it is made up.
//
// Each endpoint takes pagesize, offset, from, sortby and sortorder and answers
// HTTP 200 with { header: { success, err_code, err_msg }, result: { datasize,
// records } }; a bad parameter is success: false with an error code.

const ORIGIN = 'https://api.hkma.gov.hk';
const D = 86400000;
const P = '/public/market-data-and-statistics';

const createHkmaApi = (startMs, days) => {
  let last = startMs + (days - 1) * D;
  const day = (t) => new Date(t).toISOString().slice(0, 10);
  const ok = (records, size) => ({ json: { header: { success: true, err_code: '0000', err_msg: 'No error found' }, result: { datasize: size, records } } });
  const bad = (code, msg) => ({ json: { header: { success: false, err_code: code, err_msg: msg }, result: { datasize: 0, records: [] } } });
  const row = {
    [`${P}/monthly-statistical-bulletin/er-ir/er-eeri-daily`]: (t, i) => ({ end_of_day: day(t), usd: 7.8 + (i % 5) / 1000, gbp: 9.9, jpy: 5.2, cad: 5.7, aud: 5.1, sgd: 5.8, twd: 0.24, chf: 8.9, cny: 1.08, krw: 0.59, thb: 0.22, myr: 1.7, eur: 8.5, php: 0.14, inr: 0.094, idr: 0.049, zar: 0.42, eeri: 101.2 + i / 100 }),
    [`${P}/monthly-statistical-bulletin/er-ir/hk-interbank-ir-daily`]: (t, i) => ({ end_of_day: day(t), ir_overnight: 3.1, ir_1w: 3.5, ir_2w: 3.6, ir_1m: 3.9 + i / 1000, ir_2m: 4.0, ir_3m: 4.1, ir_6m: 4.2, ir_9m: 4.25, ir_12m: 4.3 }),
    [`${P}/daily-monetary-statistics/daily-figures-interbank-liquidity`]: (t, i) => ({ end_of_date: day(t), cu_weakside: 7.85, cu_strongside: 7.75, disc_win_base_rate: 4.75, hibor_overnight: 3.1, hibor_fixing_1m: 3.9, twi: 101.2, opening_balance: 44700 + i, closing_balance: 44700 + i, market_activities: 0, discount_window_reversal: 0, intraday_repo_reversal: 0, efbn_issuance: 0 }),
  };
  const handler = (req) => {
    const make = row[req.path];
    if (!make) return { status: 404, json: { header: { success: false, err_code: '1001', err_msg: 'API not found' } } };
    const from = req.query.get('from');
    if (from && !/^\d{4}-\d{2}-\d{2}$/.test(from)) return bad('1003', 'Invalid parameter value for from');
    const size = Number(req.query.get('pagesize') || 100);
    if (size > 1000) return bad('1003', 'Invalid parameter value for pagesize');
    const off = Number(req.query.get('offset') || 0);
    const all = [];
    for (let t = startMs, i = 0; t <= last; t += D, i += 1) if (!from || day(t) >= from) all.push(make(t, i));
    if (req.query.get('sortorder') !== 'asc') all.reverse();
    return ok(all.slice(off, off + size), all.length);
  };
  const advance = () => { last += 5 * D; };
  return { handler, advance };
};

module.exports = { createHkmaApi, ORIGIN };
