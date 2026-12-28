'use strict';
// Recorded NewsAPI.org API for the tests, written by hand in the shape of the
// NewsAPI documentation (newsapi.org/docs); NOT captured from the real API.
// Every article and source in it is made up.
//
// The key goes in the X-Api-Key header on newsapi.org/v2. /everything (q, from,
// language, sortBy, pageSize, page) and /top-headlines (country, pageSize, page)
// answer { status: 'ok', totalResults, articles }; /top-headlines/sources
// answers { status, sources }. Errors answer { status: 'error', code, message }.

const ORIGIN = 'https://newsapi.org';

const createNewsapiApi = () => {
  let calls = 0;
  let extra = 0;
  const now = Date.now();
  const a = (k, ago) => ({ source: { id: k % 2 ? null : 'example-wire', name: 'Example Wire' }, author: k % 3 ? 'A. Writer' : null, title: `Story ${k}`, description: 'Made-up description.', url: `https://example.com/story/${k}`, urlToImage: null, publishedAt: new Date(now - ago * 3600000).toISOString().replace(/\.\d+Z$/, 'Z'), content: 'Made-up content… [+1200 chars]' });
  const handler = (req) => {
    if (req.headers['x-api-key'] !== 'news-key') return { status: 401, json: { status: 'error', code: 'apiKeyInvalid', message: 'Your API key is invalid or incorrect. Check your key, or go to https://newsapi.org to create a free API key.' } };
    calls += 1;
    if (calls === 3) return { status: 429, json: { status: 'error', code: 'rateLimited', message: 'You have been rate limited.' } };
    const q = req.query;
    if (req.path === '/v2/top-headlines/sources') return { json: { status: 'ok', sources: [{ id: 'example-wire', name: 'Example Wire', description: 'Made up.', url: 'https://example.com', category: 'general', language: 'en', country: 'us' }] } };
    if (req.path === '/v2/everything') {
      if (q.get('q') !== 'solar AND storage' || q.get('language') !== 'en' || Number.isNaN(Date.parse(q.get('from')))) return { status: 400, json: { status: 'error', code: 'parametersMissing', message: 'Required parameters are missing.' } };
      const from = Date.parse(q.get('from'));
      const all = [a(1, 100), a(2, 50), a(3, 10)].concat(extra ? [a(4, 1)] : []).filter((x) => Date.parse(x.publishedAt) >= from).reverse();
      return { json: { status: 'ok', totalResults: all.length, articles: all } };
    }
    if (req.path === '/v2/top-headlines') {
      if (q.get('country') !== 'gb') return { status: 400, json: { status: 'error', code: 'parameterInvalid', message: 'bad country' } };
      return { json: { status: 'ok', totalResults: 2, articles: [a(10, 2), a(11, 3 + extra)] } };
    }
    return { status: 404, json: { status: 'error', code: 'notFound', message: 'Not found' } };
  };
  return { handler, advance: () => { extra = 1; } };
};

module.exports = { createNewsapiApi, ORIGIN };
