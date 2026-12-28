'use strict';
// Recorded Czech National Bank API for the tests, written by hand in the
// shape of the documented API (api.cnb.cz/cnbapi: exrates/daily,
// exrates/daily-month and fxrates/daily-month with yearMonth and lang); NOT
// captured from the real service. The rates in it are made up.

const ORIGIN = 'https://api.cnb.cz';
const P = '/cnbapi';

const createCnbApi = () => {
  const r = (validFor, order, country, currency, currencyCode, amount, rate) => ({ validFor, order, country, currency, amount, currencyCode, rate });
  const daily = [r('2026-12-21', 245, 'EMU', 'euro', 'EUR', 1, 24.31), r('2026-12-21', 245, 'USA', 'dollar', 'USD', 1, 23.12), r('2026-12-22', 246, 'EMU', 'euro', 'EUR', 1, 24.28), r('2026-12-22', 246, 'USA', 'dollar', 'USD', 1, 23.05)];
  const other = [r('2026-11-30', 11, 'Albania', 'lek', 'ALL', 100, 25.41), r('2026-11-30', 11, 'Kenya', 'shilling', 'KES', 100, 17.92)];
  const handler = (req) => {
    const op = req.path.slice(P.length);
    if (req.query.get('lang') !== 'EN') return { status: 400, json: { description: 'lang must be EN', errorCode: 'BAD_REQUEST' } };
    if (op === '/exrates/daily') return { json: { rates: daily.filter((x) => x.validFor === daily.at(-1).validFor) } };
    const ym = req.query.get('yearMonth') || '';
    if (!/^\d{4}-\d\d$/.test(ym)) return { status: 400, json: { description: 'yearMonth must be YYYY-MM', errorCode: 'BAD_REQUEST' } };
    if (op === '/exrates/daily-month') return { json: { rates: daily.filter((x) => x.validFor.startsWith(ym)) } };
    if (op === '/fxrates/daily-month') return { json: { rates: other.filter((x) => x.validFor.startsWith(ym)) } };
    return { status: 404, json: { description: 'Not found', errorCode: 'NOT_FOUND' } };
  };
  return { handler, advance: () => { daily.push(r('2026-12-23', 247, 'EMU', 'euro', 'EUR', 1, 24.25), r('2026-12-23', 247, 'USA', 'dollar', 'USD', 1, 23.01)); } };
};

module.exports = { createCnbApi, ORIGIN };
