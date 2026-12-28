'use strict';
// Code the Alpha Vantage config cannot say on its own.
//
// Alpha Vantage answers HTTP 200 even when it refuses a call: the body is then
// { "Error Message": ... } (a bad key or symbol) or { "Information": ... }
// (the daily limit or a premium-only option). Each records hook below stops
// the read with that text instead of reading no rows.
//
// series: daily prices come as an object keyed by day,
// { "Time Series (Daily)": { "2026-01-02": { "1. open": "…", … } } }; this
// turns it into one row per day with plain field names.
//
// The other hooks take a part of the answer as rows. Every value that is
// "None", "-" or empty becomes null, so it is not written as a number or date.

const clean = (v) => (v === 'None' || v === '-' || v === '' ? null : v);
const tidy = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/^\d+\.\s*/, ''), clean(v)]));
const guard = (body) => {
  if (!body || typeof body !== 'object') throw new Error('Alpha Vantage sent an answer that is not JSON.');
  if (body['Error Message']) throw new Error(`Alpha Vantage refused the request: ${body['Error Message']}`);
  if (body.Information) throw new Error(`Alpha Vantage: ${body.Information}`);
  return body;
};

const series = (body) => {
  const key = Object.keys(guard(body)).find((k) => k.startsWith('Time Series'));
  return Object.entries((key && body[key]) || {}).map(([date, row]) => ({ date, ...tidy(row) }));
};
const overview = (body) => (guard(body).Symbol ? [tidy(body)] : []);
const quarterlyEarnings = (body) => (guard(body).quarterlyEarnings || []).map(tidy);
const annualEarnings = (body) => (guard(body).annualEarnings || []).map(tidy);
const dividends = (body) => (guard(body).data || []).map(tidy);

module.exports = { series, overview, quarterlyEarnings, annualEarnings, dividends };
