'use strict';
// Recorded Twelve Data API for the tests, written by hand in the shape of the
// Twelve Data API documentation (twelvedata.com/docs); NOT captured from the
// real API. Every value in it is made up.
//
// The key goes in "Authorization: apikey <key>" on api.twelvedata.com.
// /time_series answers { meta, values: [{ datetime, open, high, low, close,
// volume }], status: 'ok' } with numbers as text, oldest first with
// order=asc, from start_date on (inclusive); a range with nothing in it
// answers { code: 400, message: 'No data is available on the specified dates...',
// status: 'error' }. Lists answer { data: [...], status: 'ok' }. /api_usage
// answers the plan. A bad key answers 401 { code: 401, message, status: 'error' }.

const ORIGIN = 'https://api.twelvedata.com';
const KEY = 'td0123456789abcdef0123456789abcd';

const createTwelveDataApi = () => {
  let calls = 0;
  let days = 4;
  const bars = (sym) => Array.from({ length: days }, (_, k) => {
    const p = (sym === 'AAPL' ? 190 : 410) + k;
    return { datetime: `2026-12-${String(18 + k).padStart(2, '0')}`, open: `${p}.10000`, high: `${p + 1}.50000`, low: `${p - 1}.25000`, close: `${p}.75000`, volume: String(1000000 + k) };
  });
  const handler = (req) => {
    if (req.headers.authorization !== `apikey ${KEY}`) return { status: 401, json: { code: 401, message: '**apikey** parameter is incorrect or not specified. You can get your free API key instantly following this link: https://twelvedata.com/pricing.', status: 'error' } };
    const q = req.query;
    if (req.path === '/api_usage') return { json: { timestamp: '2026-12-28 10:00:00', current_usage: 3, plan_limit: 8, plan_category: 'basic' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { code: 429, message: 'You have run out of API credits for the current minute.', status: 'error' } };
    if (req.path === '/time_series') {
      const sym = q.get('symbol');
      if (!['AAPL', 'MSFT'].includes(sym)) return { json: { code: 404, message: `**symbol** ${sym} not found`, status: 'error' } };
      if (q.get('order') !== 'asc' || !q.get('start_date')) return { json: { code: 400, message: 'bad order or start_date', status: 'error' } };
      const rows = bars(sym).filter((b) => b.datetime >= q.get('start_date'));
      if (!rows.length) return { json: { code: 400, message: 'No data is available on the specified dates. Try setting different start/end dates.', status: 'error' } };
      return { json: { meta: { symbol: sym, interval: q.get('interval'), currency: 'USD', exchange_timezone: 'America/New_York', exchange: 'NASDAQ', mic_code: 'XNGS', type: 'Common Stock' }, values: rows, status: 'ok' } };
    }
    if (req.path === '/stocks') {
      if (q.get('country') !== 'United States') return { json: { data: [], status: 'ok' } };
      return { json: { data: [{ symbol: 'AAPL', name: 'Apple Inc', currency: 'USD', exchange: 'NASDAQ', mic_code: 'XNGS', country: 'United States', type: 'Common Stock', figi_code: 'BBG000B9XRY4' }, { symbol: 'AAPL', name: 'Apple Inc', currency: 'USD', exchange: 'CBOE', mic_code: 'BATS', country: 'United States', type: 'Common Stock', figi_code: 'BBG000B9XRY4' }, { symbol: 'MSFT', name: 'Microsoft Corporation', currency: 'USD', exchange: 'NASDAQ', mic_code: 'XNGS', country: 'United States', type: 'Common Stock', figi_code: 'BBG000BPH459' }], status: 'ok' } };
    }
    if (req.path === '/forex_pairs') return { json: { data: [{ symbol: 'EUR/USD', currency_group: 'Major', currency_base: 'Euro', currency_quote: 'US Dollar' }, { symbol: 'USD/JPY', currency_group: 'Major', currency_base: 'US Dollar', currency_quote: 'Japanese Yen' }], status: 'ok' } };
    if (req.path === '/cryptocurrencies') return { json: { data: [{ symbol: 'BTC/USD', available_exchanges: ['Binance', 'Coinbase Pro'], currency_base: 'Bitcoin', currency_quote: 'US Dollar' }], status: 'ok' } };
    if (req.path === '/exchanges') return { json: { data: [{ title: 'Nasdaq Global Select', name: 'NASDAQ', code: 'XNGS', country: 'United States', timezone: 'America/New_York' }, { title: 'New York Stock Exchange', name: 'NYSE', code: 'XNYS', country: 'United States', timezone: 'America/New_York' }], status: 'ok' } };
    return { status: 404, json: { code: 404, message: 'Not found', status: 'error' } };
  };
  return { handler, advance: () => { days = 6; } };
};

module.exports = { createTwelveDataApi, ORIGIN, KEY };
