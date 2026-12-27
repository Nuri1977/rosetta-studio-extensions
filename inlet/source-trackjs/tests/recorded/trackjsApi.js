'use strict';
// Recorded TrackJS Errors API for the tests, written by hand in the shape of
// its API documentation (docs.trackjs.com, Data API: errors, errors/messages,
// errors/urls); NOT captured from a real account. Every error in it is made up.
//
// The API key goes in the Authorization header, the customer ID in the path.
// Lists answer { data, metadata: { page, size, hasMore, totalCount } }, paged
// with page and size; errors take application, startDate and sort.

const ORIGIN = 'https://api.trackjs.com';
const CUSTOMER = '9c1d2e3f';
const KEY = 'recordedTrackJsKey00112233';

const createTrackjsApi = () => {
  let calls = 0;
  const err = (id, ts, message, url) => ({ id, timestamp: ts, message, application: 'shop', url, entry: 'window', file: 'https://shop.example.com/app.js', line: 120, column: 14, browserName: 'Chrome', browserVersion: '131', osName: 'Windows', osVersion: '11', userId: 'u-1', sessionId: 's-1', correlationId: `c-${id}`, isStarred: false, trackJsUrl: `https://my.trackjs.com/details/${id}` });
  const errors = [err('e1', '2026-12-10T10:00:00Z', 'TypeError: cart is undefined', 'https://shop.example.com/cart'), err('e2', '2026-12-11T10:00:00Z', 'TypeError: cart is undefined', 'https://shop.example.com/cart'), err('e3', '2026-12-12T10:00:00Z', 'Script error.', 'https://shop.example.com/')];
  const group = (by) => Object.values(errors.reduce((m, e) => { const k = e[by]; m[k] = m[k] || { key: k, count: 0, userCount: 1, trackJsUrl: `https://my.trackjs.com/messages?${by}=x` }; m[k].count += 1; return m; }, {}));
  const list = (all, req) => {
    const size = Math.min(Number(req.query.get('size') || 250), 100);
    const page = Number(req.query.get('page') || 1);
    return { json: { data: all.slice((page - 1) * size, page * size), metadata: { page, size, hasMore: page * size < all.length, totalCount: all.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== KEY) return { status: 401, json: { message: 'Unauthorized' } };
    if (!req.path.startsWith(`/${CUSTOMER}/v1/`)) return { status: 403, json: { message: 'Forbidden' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    switch (req.path.slice(CUSTOMER.length + 1)) {
      case '/v1/errors': {
        const s = req.query.get('startDate');
        return list(errors.filter((e) => !s || Date.parse(e.timestamp) >= Date.parse(s)), req);
      }
      case '/v1/errors/messages': return list(group('message'), req);
      case '/v1/errors/urls': return list(group('url'), req);
      default: return { status: 404, json: { message: 'Not found' } };
    }
  };
  const advance = () => {
    errors.push(err('e4', '2026-12-20T10:00:00Z', 'Script error.', 'https://shop.example.com/checkout'));
  };
  return { handler, key: KEY, customer: CUSTOMER, advance };
};

module.exports = { createTrackjsApi, ORIGIN };
