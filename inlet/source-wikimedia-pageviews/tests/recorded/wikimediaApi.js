'use strict';
// Recorded Wikimedia Analytics API (pageviews and unique devices) for the
// tests, written by hand in the shape of its documentation
// (doc.wikimedia.org/generated-data-platform/aqs/analytics-api); NOT captured
// from the real API. Every count in it is made up.
//
// No key; Wikimedia asks for a user agent that says who calls. Daily counts
// take a start and end as YYYYMMDDHH and answer { items: [...] } with each
// day's timestamp as YYYYMMDD00 (unique devices: YYYYMMDD). A project or
// article with no data in the range is HTTP 404 { type, title, method,
// detail, uri }.

const ORIGIN = 'https://wikimedia.org';
const ARTICLES = ['Albert_Einstein', 'Python_(programming_language)'];

const createWikimediaApi = () => {
  let last = '20261223';
  let calls = 0;
  const notFound = (uri) => ({ status: 404, json: { type: 'https://mediawiki.org/wiki/HyperSwitch/errors/not_found', title: 'Not found.', method: 'get', detail: 'The date(s) you used are valid, but we either do not have data for those date(s), or the project you asked for is not loaded yet. Please check documentation for more information.', uri } });
  const days = (from, to) => {
    const out = [];
    for (let t = Date.parse(`${from.slice(0, 4)}-${from.slice(4, 6)}-${from.slice(6, 8)}T00:00:00Z`); t <= Date.parse(`${to.slice(0, 4)}-${to.slice(4, 6)}-${to.slice(6, 8)}T00:00:00Z`); t += 86400000) {
      const d = new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
      if (d >= '20261215' && d <= last) out.push(d);
    }
    return out;
  };
  const handler = (req) => {
    calls += 1;
    if (calls === 5) return { status: 429, json: { type: 'https://mediawiki.org/wiki/HyperSwitch/errors/request_rate_exceeded', title: 'Too many requests', method: 'get', uri: req.path } };
    if (!/^RosettaInlet\//.test(req.headers['user-agent'] || '')) return { status: 403, json: { title: 'Forbidden', detail: 'Please set a user-agent' } };
    const p = req.path.replace('/api/rest_v1/metrics', '');
    let m = /^\/pageviews\/per-article\/([^/]+)\/([^/]+)\/([^/]+)\/([^/]+)\/daily\/(\d{10})\/(\d{10})$/.exec(p);
    if (m) {
      const article = decodeURIComponent(m[4]);
      const list = m[1] === 'en.wikipedia.org' && ARTICLES.includes(article) ? days(m[5], m[6]) : [];
      if (!list.length) return notFound(p);
      return { json: { items: list.map((d, i) => ({ project: 'en.wikipedia', article, granularity: 'daily', timestamp: `${d}00`, access: m[2], agent: m[3], views: (article.startsWith('A') ? 15000 : 9000) + i })) } };
    }
    m = /^\/pageviews\/aggregate\/([^/]+)\/([^/]+)\/([^/]+)\/daily\/(\d{10})\/(\d{10})$/.exec(p);
    if (m) {
      const list = m[1] === 'en.wikipedia.org' ? days(m[4], m[5]) : [];
      if (!list.length) return notFound(p);
      return { json: { items: list.map((d, i) => ({ project: 'en.wikipedia', access: m[2], agent: m[3], granularity: 'daily', timestamp: `${d}00`, views: 250000000 + i })) } };
    }
    m = /^\/unique-devices\/([^/]+)\/([^/]+)\/daily\/(\d{10})\/(\d{10})$/.exec(p);
    if (m) {
      const list = m[1] === 'en.wikipedia.org' ? days(m[3], m[4]) : [];
      if (!list.length) return notFound(p);
      return { json: { items: list.map((d, i) => ({ project: 'en.wikipedia', 'access-site': m[2], granularity: 'daily', timestamp: d, devices: 80000000 + i, offset: 3000000, underestimate: 77000000 + i })) } };
    }
    return notFound(p);
  };
  return { handler, advance: () => { last = '20261226'; } };
};

module.exports = { createWikimediaApi, ORIGIN };
