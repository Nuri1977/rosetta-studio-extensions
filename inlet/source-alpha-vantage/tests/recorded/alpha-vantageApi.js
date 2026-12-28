'use strict';
// Recorded Alpha Vantage answers for the tests, written by hand in the shape
// of the Alpha Vantage API documentation (www.alphavantage.co/documentation);
// NOT captured from a real account. Every company in it is made up.
//
// Every call is GET /query?function=...&apikey=...; numbers come as text.
// A refused call is still HTTP 200, with { "Error Message" } or
// { "Information" }. One 429 on the way.

const ORIGIN = 'https://www.alphavantage.co';
const KEY = 'RECORDED0000KEY';
const DAY = 86400000;

const createAlphaVantageApi = () => {
  let calls = 0;
  const days = {};
  const mk = (sym, base) => { const out = {}; for (let k = 0; k < 140; k += 1) { const d = new Date(Date.UTC(2025, 7, 1) + k * DAY).toISOString().slice(0, 10); out[d] = { '1. open': (base + k).toFixed(4), '2. high': (base + k + 1).toFixed(4), '3. low': (base + k - 1).toFixed(4), '4. close': (base + k + 0.5).toFixed(4), '5. volume': String(100000 + k) }; } return out; };
  days.RECO = mk('RECO', 100); days.SMPL = mk('SMPL', 20);
  const overview = (sym) => ({ Symbol: sym, AssetType: 'Common Stock', Name: `${sym} Holdings`, Description: 'Made up.', Exchange: 'NYSE', Currency: 'USD', Country: 'USA', Sector: 'TECHNOLOGY', Industry: 'SOFTWARE', FiscalYearEnd: 'December', LatestQuarter: '2025-09-30', MarketCapitalization: '123456789000', PERatio: sym === 'SMPL' ? 'None' : '22.5', EPS: '6.1', DividendYield: '0.031', Beta: '0.7', '52WeekHigh': '250.1', '52WeekLow': '150.2', SharesOutstanding: '900000000' });
  const earnings = (sym) => ({ symbol: sym, annualEarnings: [2022, 2023, 2024].map((y) => ({ fiscalDateEnding: `${y}-12-31`, reportedEPS: '9.5' })), quarterlyEarnings: Array.from({ length: 8 }, (_, k) => ({ fiscalDateEnding: `${2024 + Math.floor(k / 4)}-${['03-31', '06-30', '09-30', '12-31'][k % 4]}`, reportedDate: '2025-01-20', reportedEPS: '2.1', estimatedEPS: '2.0', surprise: '0.1', surprisePercentage: '5', reportTime: 'post-market' })) });
  const dividends = (sym) => ({ symbol: sym, data: Array.from({ length: 6 }, (_, k) => ({ ex_dividend_date: `2025-0${k + 1}-10`, declaration_date: `2025-0${k + 1}-01`, record_date: 'None', payment_date: `2025-0${k + 1}-20`, amount: '1.67' })) });
  const handler = (req) => {
    const q = req.query;
    if (req.path !== '/query') return { status: 404, text: 'Not Found' };
    if (q.get('apikey') !== KEY) return { json: { 'Error Message': 'the parameter apikey is invalid or missing. Please claim your free API key on (https://www.alphavantage.co/support/#api-key).' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { Note: 'Slow down' } };
    const sym = q.get('symbol'); const fn = q.get('function');
    if (!days[sym]) return { json: { 'Error Message': `Invalid API call. Please retry or visit the documentation (https://www.alphavantage.co/documentation/) for ${fn}.` } };
    if (fn === 'GLOBAL_QUOTE') return { json: { 'Global Quote': { '01. symbol': sym, '05. price': '139.5000' } } };
    if (fn === 'TIME_SERIES_DAILY') {
      if (q.get('outputsize') === 'full') return { json: { Information: 'Thank you for using Alpha Vantage! The outputsize=full parameter value is a premium feature.' } };
      const entries = Object.entries(days[sym]).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 100);
      return { json: { 'Meta Data': { '1. Information': 'Daily Prices', '2. Symbol': sym, '3. Last Refreshed': entries[0][0], '4. Output Size': 'Compact', '5. Time Zone': 'US/Eastern' }, 'Time Series (Daily)': Object.fromEntries(entries) } };
    }
    if (fn === 'OVERVIEW') return { json: overview(sym) };
    if (fn === 'EARNINGS') return { json: earnings(sym) };
    if (fn === 'DIVIDENDS') return { json: dividends(sym) };
    return { json: { 'Error Message': 'Invalid API call.' } };
  };
  const advance = () => { for (const sym of ['RECO', 'SMPL']) days[sym]['2025-12-19'] = { ...days[sym]['2025-12-18'] }; };
  return { key: KEY, handler, advance };
};

module.exports = { createAlphaVantageApi, ORIGIN };
