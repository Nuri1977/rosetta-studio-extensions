'use strict';
// Recorded Fiscal Data answers for the tests, written by hand in the shape of
// the U.S. Treasury Fiscal Data API documentation (fiscaldata.treasury.gov/api-documentation);
// NOT captured from the real service. Every figure in it is made up.
//
// Each dataset is { data: [...], meta: { count, labels, dataTypes,
// 'total-count', 'total-pages' }, links }; every value is text, and a
// missing one is the text 'null'. filter is field:op:value, joined by
// commas (gte and in are used here); a bad one is a 400 { error, message }.

const ORIGIN = 'https://api.fiscaldata.treasury.gov';
const DAY = 86400000;
const BASE = '/services/api/fiscal_service';
const COUNTRIES = [['Canada', 'Dollar'], ['Mexico', 'Peso'], ['Euro Zone', 'Euro'], ['Japan', 'Yen']];
const SECURITIES = [['Marketable', 'Treasury Bills'], ['Marketable', 'Treasury Notes'], ['Non-marketable', 'Total Non-marketable']];

const createFiscalDataApi = (today) => {
  let last = today - 2 * DAY;
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  const calendar = (t) => { const d = new Date(t); return { record_fiscal_year: String(d.getUTCFullYear() + (d.getUTCMonth() >= 9 ? 1 : 0)), record_fiscal_quarter: String(((d.getUTCMonth() + 3) % 12 / 3 | 0) + 1), record_calendar_year: String(d.getUTCFullYear()), record_calendar_quarter: String((d.getUTCMonth() / 3 | 0) + 1), record_calendar_month: String(d.getUTCMonth() + 1).padStart(2, '0'), record_calendar_day: String(d.getUTCDate()).padStart(2, '0') }; };
  const days = () => { const out = []; for (let t = today - 400 * DAY; t <= last; t += DAY) if (new Date(t).getUTCDay() % 6) out.push(t); return out; };
  const monthEnds = () => days().filter((t) => new Date(t + DAY).getUTCDate() === 1 || t === last);
  const sets = {
    '/v2/accounting/od/debt_to_penny': () => days().map((t, i) => ({ record_date: iso(t), debt_held_public_amt: String(28000000000000 + i * 1000000), intragov_hold_amt: i % 50 === 7 ? 'null' : String(7000000000000 + i), tot_pub_debt_out_amt: String(35000000000000 + i * 1000001), src_line_nbr: '1', ...calendar(t) })),
    '/v2/accounting/od/avg_interest_rates': () => monthEnds().flatMap((t) => SECURITIES.map(([type, desc], k) => ({ record_date: iso(t), security_type_desc: type, security_desc: desc, avg_interest_rate_amt: (3.5 + k / 4).toFixed(3), src_line_nbr: String(k + 1), ...calendar(t) }))),
    '/v1/accounting/od/rates_of_exchange': () => monthEnds().filter((t) => [2, 5, 8, 11].includes(new Date(t).getUTCMonth()) || t === last).flatMap((t) => COUNTRIES.map(([country, currency], k) => ({ record_date: iso(t), country, currency, country_currency_desc: `${country}-${currency}`, exchange_rate: (1.25 + k * 10).toFixed(3), effective_date: iso(t), src_line_nbr: String(k + 1), ...calendar(t) }))),
  };
  const handler = (req) => {
    const make = sets[req.path.replace(BASE, '')];
    if (!req.path.startsWith(BASE) || !make) return { status: 404, json: { error: 'Not Found', message: 'No such endpoint' } };
    let rows = make();
    for (const part of (req.query.get('filter') || '').split(/,(?![^(]*\))/).filter(Boolean)) {
      const [field, op, ...rest] = part.split(':'); const value = rest.join(':');
      if (op === 'gte') { if (!/^\d{4}-\d\d-\d\d$/.test(value)) return { status: 400, json: { error: 'Invalid Query Param', message: `Invalid value for ${field}` } }; rows = rows.filter((r) => r[field] >= value); } else if (op === 'in') { const set = value.replace(/^\(|\)$/g, '').split(','); rows = rows.filter((r) => set.includes(r[field])); } else return { status: 400, json: { error: 'Invalid Query Param', message: `Unknown filter ${op}` } };
    }
    const sort = req.query.get('sort') || '';
    rows.sort((a, b) => (a.record_date < b.record_date ? -1 : a.record_date > b.record_date ? 1 : 0) * (sort.startsWith('-') ? -1 : 1));
    const size = Number(req.query.get('page[size]') || 100); const number = Number(req.query.get('page[number]') || 1);
    const data = rows.slice((number - 1) * size, number * size);
    return { json: { data, meta: { count: data.length, labels: {}, dataTypes: {}, 'total-count': rows.length, 'total-pages': Math.ceil(rows.length / size) }, links: { self: `&page%5Bnumber%5D=${number}` } } };
  };
  const advance = () => { last += DAY; while (!(new Date(last).getUTCDay() % 6)) last += DAY; };
  const count = (path, from) => sets[path]().filter((r) => r.record_date >= from).length;
  const maxDate = (path, from) => sets[path]().filter((r) => r.record_date >= from).map((r) => r.record_date).sort().pop();
  return { handler, advance, count, maxDate };
};

module.exports = { createFiscalDataApi, ORIGIN, DAY };
