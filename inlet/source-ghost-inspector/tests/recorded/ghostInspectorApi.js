'use strict';
// Recorded Ghost Inspector API v1 for the tests, written by hand in the shape
// of Ghost Inspector's API documentation (ghostinspector.com/docs/api); NOT
// captured from a real account. Every name and address in it is made up.
//
// apiKey query parameter. Answers are { code: 'SUCCESS', data }; result lists
// take count (up to 50) and offset. Errors are { code: 'ERROR', message }.

const ORIGIN = 'https://api.ghostinspector.com';
const KEY = 'gi_recorded';

const createGhostInspectorApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00.000Z`;
  const org = { _id: 'o1', name: 'Acme' };
  const suites = [{ _id: 's1', name: 'Checkout', organization: org, folder: 'f1', testCount: 2, startUrl: 'https://shop.example.com', browser: 'chrome', region: 'us-east-1', dateCreated: t(1) }, { _id: 's2', name: 'Marketing', organization: org, folder: null, testCount: 1, startUrl: 'https://example.com', browser: 'firefox', region: 'eu-west-1', dateCreated: t(2) }];
  const test = (id, s, name) => ({ _id: id, name, suite: { _id: s, name: 'x' }, startUrl: 'https://shop.example.com', browser: 'chrome', region: 'us-east-1', passing: id !== 't2', screenshotComparePassing: true, dateCreated: t(3), dateUpdated: t(4) });
  const tests = { s1: [test('t1', 's1', 'Add to cart'), test('t2', 's1', 'Pay')], s2: [test('t3', 's2', 'Home page')] };
  const result = (tid, k) => ({ _id: `r-${tid}-${k}`, name: 'run', test: { _id: tid, name: 'x' }, suite: 's1', passing: k % 7 !== 0, screenshotComparePassing: true, executionTime: 12000 + k, browser: 'chrome', region: 'us-east-1', startUrl: 'https://shop.example.com', endUrl: 'https://shop.example.com/cart', dateExecutionStarted: t(1 + (k % 25)), dateExecutionFinished: t(1 + (k % 25)) });
  const results = { t1: Array.from({ length: 60 }, (_, k) => result('t1', k + 1)), t2: [result('t2', 1), result('t2', 2)], t3: [result('t3', 1)] };
  const sres = (s, k) => ({ _id: `sr-${s}-${k}`, name: 'run', suite: { _id: s, name: 'x' }, passing: k === 1, countPassing: 2, countFailing: k === 1 ? 0 : 1, countUnknown: 0, executionTime: 40000, dateExecutionStarted: t(10 + k), dateExecutionFinished: t(10 + k) });
  const suiteResults = { s1: [sres('s1', 1), sres('s1', 2)], s2: [sres('s2', 1)] };
  const ok = (data) => ({ json: { code: 'SUCCESS', data } });
  const handler = (req) => {
    if (req.query.get('apiKey') !== KEY) return { status: 401, json: { code: 'ERROR', message: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'ERROR', message: 'Rate limit exceeded' } };
    const cnt = Number(req.query.get('count') || 10);
    const off = Number(req.query.get('offset') || 0);
    if (req.path === '/v1/folders/') return ok([{ _id: 'f1', name: 'Shop', organization: org }]);
    if (req.path === '/v1/suites/') return ok(suites);
    let m = req.path.match(/^\/v1\/suites\/(s\d)\/(tests|results)\/$/);
    if (m && m[2] === 'tests') return ok(tests[m[1]]);
    if (m) return ok(suiteResults[m[1]].slice(off, off + cnt));
    m = req.path.match(/^\/v1\/tests\/(t\d)\/results\/$/);
    if (m) return ok(results[m[1]].slice(off, off + cnt));
    return { status: 404, json: { code: 'ERROR', message: 'Not found' } };
  };
  const advance = () => { results.t3.push(result('t3', 2)); tests.s2.push(test('t4', 's2', 'Pricing page')); results.t4 = []; suiteResults.s2.push(sres('s2', 2)); };
  return { handler, key: KEY, advance };
};

module.exports = { createGhostInspectorApi, ORIGIN };
