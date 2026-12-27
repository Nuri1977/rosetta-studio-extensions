'use strict';
// End to end against recorded Pirsch answers (tests/recorded/pirschApi.js,
// sample data written by hand in the shape of the Pirsch API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// today's figures grow, and an incremental sync that reads only recent days.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPirschApi, ORIGIN } = require('./recorded/pirschApi');
const connector = require('../main');

const api = createPirschApi();

runRecordedApiSuite({
  name: 'Pirsch',
  type: 'source-pirsch',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_key: ` ${api.key} `, period_days: 30 },
  badConfig: { access_key: 'wrong' },
  badMessage: /Pirsch refused the access key \(unauthorized\)/,
  streams: ['domains', 'visitors_daily', 'pages', 'referrers', 'countries', 'browsers', 'operating_systems'],
  // 366 days for the first domain (a year back to today), 20 for the second.
  first: { domains: 2, visitors_daily: 386, pages: 4, referrers: 4, countries: 4, browsers: 2, operating_systems: 2 },
  // The last 3 days before the cursor and today, for each domain.
  second: { domains: 2, visitors_daily: 8, pages: 4, referrers: 4, countries: 4, browsers: 2, operating_systems: 2 },
  after: async ({ n, warehouse, requests }) => {
    const r = requests.find((x) => x.path === '/api/v1/statistics/page');
    assert.equal(r.query.get('id'), 'dom-1');
    assert.match(r.query.get('from'), /^\d{4}-\d\d-\d\d$/);
    assert.equal(await n('SELECT count(*) AS n FROM raw.visitors_daily'), 386);
    assert.equal(await n("SELECT visitors AS n FROM raw.visitors_daily WHERE domain_id = 'dom-1' AND day = current_date"), 999);
    const [p] = await warehouse("SELECT (period_to - period_from)::INTEGER AS d, average_time_spent_seconds::INTEGER AS t FROM raw.pages WHERE domain_id = 'dom-1' AND path = '/pricing'");
    assert.deepEqual({ ...p }, { d: 30, t: 75 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.referrers WHERE referrer = '' AND referrer_name = ''"), 2);
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'domains'")).map((x) => x.c);
    assert.ok(!cols.includes('identification_code'));
  },
});
