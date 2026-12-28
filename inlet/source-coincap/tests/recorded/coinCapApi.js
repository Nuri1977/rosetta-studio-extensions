'use strict';
// Recorded CoinCap API v3 for the tests, written by hand in the shape of its
// documentation (pro.coincap.io/api-docs); NOT captured from the real API.
// Every value in it is made up.
//
// The key goes in "Authorization: Bearer <key>" on rest.coincap.io/v3. Answers
// are { timestamp, data } with numbers as text; /assets and /markets page with
// limit (at most 2000) and offset; /assets/{id}/history takes interval, start
// and end in milliseconds and answers { data: [{ priceUsd, time,
// circulatingSupply, date }] }. A bad key answers 403 { error }.

const ORIGIN = 'https://rest.coincap.io';
const KEY = 'cc0123456789abcdef0123456789abcdef0123456789abcdef0123456789ab';

const createCoinCapApi = () => {
  let calls = 0;
  let days = 3;
  const ts = 1766900000000;
  const asset = (id, rank, sym, price) => ({ id, rank: String(rank), symbol: sym, name: id[0].toUpperCase() + id.slice(1), supply: '19800000.0000000000000000', maxSupply: id === 'bitcoin' ? '21000000.0000000000000000' : null, marketCapUsd: '1900000000000.1234', volumeUsd24Hr: '25000000000.5', priceUsd: price, changePercent24Hr: '-1.2345', vwap24Hr: price, explorer: `https://explorer.example/${id}`, tokens: {} });
  const handler = (req) => {
    const q = req.query;
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 403, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'Too Many Requests' } };
    if (req.path === '/v3/assets') { const all = [asset('bitcoin', 1, 'BTC', '96000.12'), asset('ethereum', 2, 'ETH', '3400.5'), asset('tether', 3, 'USDT', '1.0001')]; const o = Number(q.get('offset') || 0); const l = Number(q.get('limit')); return l > 2000 ? { status: 400, json: { error: 'limit must be at most 2000' } } : { json: { timestamp: ts, data: all.slice(o, o + l) } }; }
    const h = req.path.match(/^\/v3\/assets\/([a-z-]+)\/history$/);
    if (h) {
      const start = Number(q.get('start')); const end = Number(q.get('end'));
      if (q.get('interval') !== 'd1' || !(start > 0) || !(end > start)) return { status: 400, json: { error: 'missing interval, start or end' } };
      const rows = Array.from({ length: days }, (_, k) => { const t = Date.UTC(2026, 11, 20 + k); return { priceUsd: String((h[1] === 'bitcoin' ? 95000 : 3300) + k * 10), time: t, circulatingSupply: '19800000', date: new Date(t).toISOString() }; }).filter((r) => r.time >= start && r.time <= end);
      return { json: { data: rows, timestamp: ts } };
    }
    if (req.path === '/v3/exchanges') return { json: { timestamp: ts, data: [{ exchangeId: 'binance', name: 'Binance', rank: '1', percentTotalVolume: '30.5', volumeUsd: '12000000000.12', tradingPairs: '1500', socket: true, exchangeUrl: 'https://www.binance.com/', updated: ts }, { exchangeId: 'kraken', name: 'Kraken', rank: '2', percentTotalVolume: '5.1', volumeUsd: '900000000', tradingPairs: '600', socket: false, exchangeUrl: 'https://www.kraken.com/', updated: ts }] } };
    if (req.path === '/v3/markets') { const all = [{ exchangeId: 'binance', rank: '1', baseSymbol: 'BTC', baseId: 'bitcoin', quoteSymbol: 'USDT', quoteId: 'tether', priceQuote: '96000.1', priceUsd: '96010.2', volumeUsd24Hr: '3000000000', percentExchangeVolume: '25.1', tradesCount24Hr: '1500000', updated: ts }, { exchangeId: 'kraken', rank: '1', baseSymbol: 'ETH', baseId: 'ethereum', quoteSymbol: 'USD', quoteId: 'united-states-dollar', priceQuote: '3400.2', priceUsd: '3400.2', volumeUsd24Hr: '200000000', percentExchangeVolume: '20', tradesCount24Hr: null, updated: ts }]; return { json: { timestamp: ts, data: all.filter((m) => !q.get('exchangeId') || m.exchangeId === q.get('exchangeId')) } }; }
    if (req.path === '/v3/rates') return { json: { timestamp: ts, data: [{ id: 'euro', symbol: 'EUR', currencySymbol: '€', type: 'fiat', rateUsd: '1.0412' }, { id: 'bitcoin', symbol: 'BTC', currencySymbol: '₿', type: 'crypto', rateUsd: '96000.12' }] } };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { days = 5; } };
};

module.exports = { createCoinCapApi, ORIGIN, KEY };
