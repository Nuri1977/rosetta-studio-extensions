'use strict';
// Code the Frankfurter config cannot say on its own.
//
// Frankfurter gives rates as a map, not a list: the latest rates as
// { base, date, rates: { USD: 1.04 } } and a range of days as
// { base, start_date, end_date, rates: { '2024-01-02': { USD: 1.09 } } }.
// fxRows turns either into one row per day and currency; fxCurrencies turns
// { AUD: 'Australian Dollar' } into rows.

const fxRows = (body) => {
  if (!body || typeof body !== 'object' || !body.rates || typeof body.rates !== 'object') return [];
  const out = [];
  const one = (date, rates) => {
    for (const [currency, rate] of Object.entries(rates || {})) if (typeof rate === 'number') out.push({ date, base: body.base, currency, rate });
  };
  if (body.date) one(body.date, body.rates);
  else for (const [date, rates] of Object.entries(body.rates).sort(([a], [b]) => (a < b ? -1 : 1))) one(date, rates);
  return out;
};

const fxCurrencies = (body) => (body && typeof body === 'object' ? Object.entries(body).filter(([, name]) => typeof name === 'string').map(([code, name]) => ({ code, name })) : []);

module.exports = { fxRows, fxCurrencies };
