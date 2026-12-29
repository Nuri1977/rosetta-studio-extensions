'use strict';
// Recorded National Bank of Georgia API for the tests, written by hand in the
// shape of the documented API (nbg.gov.ge/gw/api/ct/monetarypolicy/
// currencies/en/json/?date=&currencies=: a list with one day and its
// currencies); NOT captured from the real service. The rates are made up.

const ORIGIN = 'https://nbg.gov.ge';
const P = '/gw/api/ct/monetarypolicy';
const c = (day, code, quantity, rate, diff, name) => ({ code, quantity, rateFormated: rate.toFixed(4), diffFormated: diff.toFixed(4), rate, name, diff, date: `${day}T13:00:00.000Z`, validFromDate: `${day}T00:00:00.000Z` });

const createNbgApi = () => {
  const days = {
    '2026-12-20': [c('2026-12-20', 'USD', 1, 2.71, 0.001, 'US Dollar'), c('2026-12-20', 'EUR', 1, 2.83, -0.002, 'Euro'), c('2026-12-20', 'JPY', 100, 1.78, 0.01, 'Japanese Yen')],
    '2026-12-21': [c('2026-12-21', 'USD', 1, 2.712, 0.002, 'US Dollar'), c('2026-12-21', 'EUR', 1, 2.835, 0.005, 'Euro'), c('2026-12-21', 'JPY', 100, 1.77, -0.01, 'Japanese Yen')],
  };
  let last = '2026-12-21';
  const handler = (req) => {
    if (req.path !== `${P}/currencies/en/json/`) return { status: 404, json: { message: 'Not found' } };
    const date = req.query.get('date') || last;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { status: 400, json: { title: 'One or more validation errors occurred.' } };
    // Days without a rate of their own answer with the last rate before them.
    const day = Object.keys(days).filter((d) => d <= date).sort().at(-1);
    const want = (req.query.get('currencies') || '').split(',').filter(Boolean);
    const list = (days[day] || []).filter((r) => !want.length || want.includes(r.code));
    return { json: [{ date: `${date}T00:00:00.000Z`, currencies: list }] };
  };
  return { handler, advance: () => { days['2026-12-22'] = [c('2026-12-22', 'USD', 1, 2.715, 0.003, 'US Dollar'), c('2026-12-22', 'EUR', 1, 2.84, 0.005, 'Euro'), c('2026-12-22', 'JPY', 100, 1.76, -0.01, 'Japanese Yen')]; last = '2026-12-22'; } };
};

module.exports = { createNbgApi, ORIGIN };
