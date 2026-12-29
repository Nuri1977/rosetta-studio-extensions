'use strict';
// Recorded Frankfurter answers for the tests, written by hand in the shape of
// the Frankfurter API documentation (frankfurter.dev, API v1); NOT captured
// from the real service. The rates in it are made up.
//
// /v1/latest is { amount, base, date, rates: { CUR: n } }; a range
// /v1/A..B is { amount, base, start_date, end_date, rates: { day: { CUR: n } } }
// with working days only (and one made-up new day after advance()),
// starting at the working day on or before A; an
// unknown currency is a 404 { message: 'not found' }.

const ORIGIN = 'https://api.frankfurter.dev';
const CURRENCIES = { EUR: 'Euro', GBP: 'British Pound', JPY: 'Japanese Yen', USD: 'United States Dollar', MKD: 'Macedonian Denar' };
const DAY = 86400000;
const day = (t) => new Date(t).toISOString().slice(0, 10);
const weekday = (t) => ![0, 6].includes(new Date(t).getUTCDay());

const createFrankfurterApi = (today) => {
  let last = today - DAY;
  while (!weekday(last)) last -= DAY;
  let extra = null;
  const served = (t) => (weekday(t) && t <= last) || t === extra;
  const rate = (d, cur) => Math.round((1 + (cur.charCodeAt(0) % 7) / 10 + ((Date.parse(`${d}T00:00:00Z`) / DAY) % 30) / 1000) * 10000) / 10000;
  const rates = (d, base, symbols) => Object.fromEntries(symbols.filter((c) => c !== base).map((c) => [c, rate(d, c)]));
  const latest = () => extra ?? last;
  const handler = (req) => {
    const base = (req.query.get('base') || 'EUR').toUpperCase();
    const symbols = req.query.get('symbols') ? req.query.get('symbols').split(',') : Object.keys(CURRENCIES);
    if (req.path === '/v1/currencies') return { json: CURRENCIES };
    if (!CURRENCIES[base] || symbols.some((s) => !CURRENCIES[s])) return { status: 404, json: { message: 'not found' } };
    if (req.path === '/v1/latest') return { json: { amount: 1.0, base, date: day(latest()), rates: rates(day(latest()), base, symbols) } };
    const m = req.path.match(/^\/v1\/(\d{4}-\d\d-\d\d)\.\.(\d{4}-\d\d-\d\d)?$/);
    if (!m) return { status: 404, json: { message: 'not found' } };
    let from = Date.parse(`${m[1]}T00:00:00Z`);
    while (!served(from) && from > Date.parse('1999-01-04T00:00:00Z')) from -= DAY;
    const to = Math.min(m[2] ? Date.parse(`${m[2]}T00:00:00Z`) : latest(), latest());
    const days = [];
    for (let t = from; t <= to; t += DAY) if (served(t)) days.push(day(t));
    return { json: { amount: 1.0, base, start_date: days[0] || m[1], end_date: days[days.length - 1] || m[1], rates: Object.fromEntries(days.map((d) => [d, rates(d, base, symbols)])) } };
  };
  // Days served on or after a (YYYY-MM-DD).
  const count = (a) => { let n = 0; for (let t = Date.parse(`${a}T00:00:00Z`); t <= latest(); t += DAY) if (served(t)) n += 1; return n; };
  const advance = () => { extra = today; };
  return { handler, advance, count, lastDay: () => day(latest()) };
};

module.exports = { createFrankfurterApi, ORIGIN, DAY };
