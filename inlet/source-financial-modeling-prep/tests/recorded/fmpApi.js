'use strict';
// Recorded Financial Modeling Prep "stable" API for the tests, written by hand
// in the shape of its documentation (site.financialmodelingprep.com/developer/docs);
// NOT captured from the real API. Every value in it is made up.
//
// Every call takes apikey in the query; a bad key is HTTP 401
// { "Error Message": "Invalid API KEY. ..." }. profile, quote,
// historical-price-eod/full (from, to; newest first) and income-statement
// (period, limit) answer plain JSON lists, one symbol a call.

const ORIGIN = 'https://financialmodelingprep.com';
const KEY = 'fmp-test-key';
const NAMES = { AAPL: 'Apple Inc.', MSFT: 'Microsoft Corporation' };

const createFmpApi = () => {
  let days = 3;
  let calls = 0;
  const handler = (req) => {
    const q = req.query;
    calls += 1;
    if (q.get('apikey') !== KEY) return { status: 401, json: { 'Error Message': 'Invalid API KEY. Feel free to create a Free API Key.' } };
    if (calls === 6) return { status: 429, json: { 'Error Message': 'Limit Reach. Please upgrade your plan.' } };
    const s = q.get('symbol');
    if (!NAMES[s]) return { json: [] };
    const p = s === 'AAPL' ? 250 : 480;
    if (req.path === '/stable/profile') return { json: [{ symbol: s, price: p, marketCap: p * 15e9, beta: 1.2, lastDividend: 1.04, range: `${p - 80}-${p + 10}`, change: 1.5, changePercentage: 0.6, volume: 40000000, averageVolume: 50000000, companyName: NAMES[s], currency: 'USD', cik: '0000320193', isin: 'US0378331005', cusip: '037833100', exchangeFullName: 'NASDAQ Global Select', exchange: 'NASDAQ', industry: 'Consumer Electronics', website: 'https://www.example.com', description: 'A made-up company for tests.', ceo: 'A. Person', sector: 'Technology', country: 'US', fullTimeEmployees: '164000', phone: '000', address: '1 Test Way', city: 'Testville', state: 'CA', zip: '00000', image: '', ipoDate: '1980-12-12', defaultImage: false, isEtf: false, isActivelyTrading: true, isAdr: false, isFund: false }] };
    if (req.path === '/stable/quote') return { json: [{ symbol: s, name: NAMES[s], price: p, changePercentage: 0.6, change: 1.5, volume: 40000000, dayLow: p - 3, dayHigh: p + 2, yearHigh: p + 10, yearLow: p - 80, marketCap: p * 15e9, priceAvg50: p - 5, priceAvg200: p - 20, exchange: 'NASDAQ', open: p - 1, previousClose: p - 1.5, timestamp: 1766779200 }] };
    if (req.path === '/stable/historical-price-eod/full') {
      const from = q.get('from'); const to = q.get('to');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from || '') || !/^\d{4}-\d{2}-\d{2}$/.test(to || '')) return { status: 400, json: { 'Error Message': 'Invalid date' } };
      return { json: Array.from({ length: days }, (_, k) => { const d = new Date(Date.UTC(2026, 11, 20 + k)).toISOString().slice(0, 10); const b = p + k; return { symbol: s, date: d, open: b, high: b + 2, low: b - 2, close: b + 1, volume: 1000000 + k, change: 1, changePercent: 0.4, vwap: b + 0.5 }; }).filter((r) => r.date >= from && r.date <= to).reverse() };
    }
    if (req.path === '/stable/income-statement') {
      if (!['annual', 'quarter'].includes(q.get('period'))) return { status: 400, json: { 'Error Message': 'Invalid period' } };
      return { json: [2025, 2024].map((y) => ({ date: `${y}-09-27`, symbol: s, reportedCurrency: 'USD', cik: '0000320193', filingDate: `${y}-10-31`, acceptedDate: `${y}-10-31 06:01:36`, fiscalYear: String(y), period: 'FY', revenue: 391035000000 - (2025 - y) * 1e10, costOfRevenue: 210352000000, grossProfit: 180683000000, researchAndDevelopmentExpenses: 31370000000, sellingGeneralAndAdministrativeExpenses: 26097000000, operatingExpenses: 57467000000, operatingIncome: 123216000000, interestExpense: 0, incomeBeforeTax: 123485000000, incomeTaxExpense: 29749000000, netIncome: 93736000000, ebitda: 134661000000, eps: 6.11, epsDiluted: 6.08, weightedAverageShsOut: 15343783000, weightedAverageShsOutDil: 15408095000 })) };
    }
    return { status: 404, json: { 'Error Message': 'Not found' } };
  };
  return { handler, advance: () => { days = 5; }, KEY };
};

module.exports = { createFmpApi, ORIGIN, KEY };
