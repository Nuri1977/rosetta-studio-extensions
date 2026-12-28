'use strict';
// Recorded Finnhub API for the tests, written by hand in the shape of the
// Finnhub API documentation (finnhub.io/docs/api); NOT captured from the real
// API. Every company, price and article in it is made up.
//
// The key goes in the X-Finnhub-Token header on finnhub.io/api/v1.
// /stock/profile2 answers one object ({} for an unknown symbol); /quote answers
// { c, d, dp, h, l, o, pc, t } (all 0 for an unknown symbol);
// /company-news?symbol&from&to and /news?category answer a bare list of
// articles with a unix datetime. A bad key answers 401 { error }.

const ORIGIN = 'https://finnhub.io';
const DAY = 86400;

const createFinnhubApi = () => {
  let calls = 0;
  let extra = 0;
  const now = Math.floor(Date.now() / 1000);
  const article = (id, sym, ago) => ({ category: 'company', datetime: now - ago, headline: `${sym} news ${id}`, id, image: '', related: sym, source: 'Example Wire', summary: 'Made-up summary.', url: `https://example.com/n/${id}` });
  const handler = (req) => {
    if (req.headers['x-finnhub-token'] !== 'fh-key') return { status: 401, json: { error: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'API limit reached. Please try again later. Remaining Limit: 0' } };
    const q = req.query; const s = q.get('symbol');
    const known = ['ACME', 'GLOBX'].includes(s);
    if (req.path === '/api/v1/quote') return { json: known ? { c: 101.5 + extra, d: 1.2, dp: 1.19, h: 102, l: 99.8, o: 100, pc: 100.3, t: 1798376400 + extra * 60 } : { c: 0, d: null, dp: null, h: 0, l: 0, o: 0, pc: 0, t: 0 } };
    if (req.path === '/api/v1/stock/profile2') return { json: known ? { country: 'US', currency: 'USD', exchange: 'NASDAQ NMS - GLOBAL MARKET', finnhubIndustry: 'Technology', ipo: '1999-05-01', logo: 'https://example.com/logo.png', marketCapitalization: 120345.6, name: `${s} Inc`, phone: '15555550100', shareOutstanding: 1500.2, ticker: s, weburl: 'https://example.com/' } : {} };
    if (req.path === '/api/v1/company-news') {
      const from = Date.parse(`${q.get('from')}T00:00:00Z`) / 1000;
      if (!from || !/^\d{4}-\d\d-\d\d$/.test(q.get('to') || '')) return { status: 422, json: { error: 'Wrong from/to' } };
      const all = known ? [article(s === 'ACME' ? 100 : 200, s, 10 * DAY), article(s === 'ACME' ? 101 : 201, s, 3 * DAY)].concat(extra && s === 'ACME' ? [article(102, s, 60)] : []) : [];
      return { json: all.filter((a) => a.datetime >= from).reverse() };
    }
    if (req.path === '/api/v1/news') return { json: [0, 1, 2 + extra].map((k) => ({ ...article(900 + k, '', k * 3600), category: 'top news' })) };
    return { status: 404, json: { error: 'Not found' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createFinnhubApi, ORIGIN };
