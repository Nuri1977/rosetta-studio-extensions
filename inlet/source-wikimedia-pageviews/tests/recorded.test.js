'use strict';
// End to end against recorded Wikimedia answers (tests/recorded/wikimediaApi.js,
// sample data written by hand in the shape of the Wikimedia Analytics API
// documentation, not captured from the real API): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then three new days and a second sync that starts two days before
// the saved day. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWikimediaApi, ORIGIN } = require('./recorded/wikimediaApi');
const connector = require('../main');

const api = createWikimediaApi();

runRecordedApiSuite({
  name: 'Wikimedia Pageviews',
  type: 'source-wikimedia-pageviews',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { project: 'https://en.wikipedia.org', articles: 'Albert Einstein, Python_(programming_language)', start_date: '2026-12-10', contact: 'data@example.com' },
  badConfig: { project: 'xx.wikipedia.org' },
  badMessage: /Wikimedia has no views of xx\.wikipedia\.org/,
  streams: ['article_views_daily', 'project_views_daily', 'unique_devices_daily'],
  first: { article_views_daily: 18, project_views_daily: 9, unique_devices_daily: 9 },
  second: { article_views_daily: 12, project_views_daily: 6, unique_devices_daily: 6 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.includes('/per-article/en.wikipedia.org/all-access/user/Python_(programming_language)/daily/2026122100/') || r.path.includes('/Python_%28programming_language%29/daily/2026122100/')), 'goes on two days before the saved day');
    assert.ok(requests.filter((r) => r.path.includes('/per-article/')).every((r) => /data@example\.com/.test(r.headers['user-agent'])), 'sends the contact in the user agent');
    const [a] = await warehouse("SELECT count(*)::INT AS n, max(day)::VARCHAR AS d, max(views)::INT AS v FROM raw.article_views_daily WHERE article = 'Albert_Einstein'");
    assert.deepEqual({ ...a }, { n: 12, d: '2026-12-26', v: 15005 });
    const [u] = await warehouse("SELECT access_site, devices FROM raw.unique_devices_daily WHERE day = '2026-12-15'");
    assert.deepEqual({ ...u }, { access_site: 'all-sites', devices: 80000000n });
  },
});
