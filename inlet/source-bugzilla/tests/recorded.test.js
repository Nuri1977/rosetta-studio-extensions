'use strict';
// End to end against recorded Bugzilla answers (tests/recorded/bugzillaApi.js,
// sample data written by hand in the shape of Bugzilla's WebService API
// reference, not captured from a real server): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new bug and a second sync that reads only what changed (the
// filter includes the newest bug read before, so it comes again).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBugzillaApi, ORIGIN } = require('./recorded/bugzillaApi');
const connector = require('../main');

const api = createBugzillaApi();

runRecordedApiSuite({
  name: 'Bugzilla',
  type: 'source-bugzilla',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/rest/`, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Bugzilla refused the API key \(The API key you specified is invalid/,
  streams: ['bugs', 'products', 'components'],
  first: { bugs: 520, products: 2, components: 3 },
  second: { bugs: 2, products: 2, components: 3 },
  after: async ({ n, requests }) => {
    assert.ok(requests.some((r) => r.path === '/rest/bug' && r.query.get('offset') === '500' && r.query.get('order') === 'bug_id'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.bugs WHERE product = 'Mailer'"), 173);
    assert.equal(await n("SELECT count(*) AS n FROM raw.components WHERE product = 'Firebird' AND product_id = 1"), 2);
  },
});
