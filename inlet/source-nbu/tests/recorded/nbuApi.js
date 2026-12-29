'use strict';
// Recorded National Bank of Ukraine API for the tests, written by hand in the
// shape of the documented API (bank.gov.ua/ua/open-data/api-dev:
// NBUStatService/v1/statdirectory/exchange?json and
// NBU_Exchange/exchange_site?start=&end=&json); NOT captured from the real
// service. The rates in it are made up.

const ORIGIN = 'https://bank.gov.ua';
const row = (d, cc, r030, txt, enname, rate, units = 1) => ({ exchangedate: d, r030, cc, txt, enname, rate: rate * units, units, rate_per_unit: rate, group: '1', calcdate: d });
const ymd = (d) => d.split('.').reverse().join('');

const createNbuApi = () => {
  const history = [
    row('20.12.2026', 'USD', 840, 'Долар США', 'US Dollar', 41.9),
    row('20.12.2026', 'EUR', 978, 'Євро', 'Euro', 43.6),
    row('21.12.2026', 'USD', 840, 'Долар США', 'US Dollar', 41.95),
    row('21.12.2026', 'EUR', 978, 'Євро', 'Euro', 43.7),
    row('21.12.2026', 'JPY', 392, 'Єна', 'Yen', 0.27, 10),
  ];
  const handler = (req) => {
    if (!req.query.has('json')) return { text: '<?xml version="1.0"?><exchange/>' };
    if (req.path === '/NBUStatService/v1/statdirectory/exchange') {
      const last = history.at(-1).exchangedate;
      return { json: history.filter((r) => r.exchangedate === last).map(({ exchangedate, r030, cc, txt, rate_per_unit }) => ({ r030, txt, rate: rate_per_unit, cc, exchangedate })) };
    }
    if (req.path === '/NBU_Exchange/exchange_site') {
      const a = req.query.get('start'); const b = req.query.get('end');
      if (!/^\d{8}$/.test(a || '') || !/^\d{8}$/.test(b || '')) return { status: 400, json: { message: 'Wrong date format' } };
      return { json: history.filter((r) => ymd(r.exchangedate) >= a && ymd(r.exchangedate) <= b) };
    }
    return { status: 404, json: { message: 'Not found' } };
  };
  return { handler, advance: () => { history.push(row('22.12.2026', 'USD', 840, 'Долар США', 'US Dollar', 42.0), row('22.12.2026', 'EUR', 978, 'Євро', 'Euro', 43.8)); } };
};

module.exports = { createNbuApi, ORIGIN };
