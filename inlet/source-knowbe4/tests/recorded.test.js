'use strict';
// End to end against recorded KnowBe4 answers (tests/recorded/knowbe4Api.js,
// sample data written by hand in the shape of KnowBe4's Reporting API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a changed user and a new group, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKnowbe4Api, ORIGIN } = require('./recorded/knowbe4Api');
const connector = require('../main');

const api = createKnowbe4Api();

runRecordedApiSuite({
  name: 'KnowBe4',
  type: 'source-knowbe4',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, region: 'eu' },
  badConfig: { api_key: 'wrong', region: 'eu' },
  badMessage: /KnowBe4 refused the Reporting API key \(Invalid token\)/,
  streams: ['users', 'groups', 'phishing_campaigns', 'phishing_security_tests', 'training_campaigns', 'training_enrollments', 'store_purchases'],
  first: { users: 640, groups: 2, phishing_campaigns: 1, phishing_security_tests: 2, training_campaigns: 1, training_enrollments: 30, store_purchases: 1 },
  // Every stream is read whole again.
  second: { users: 640, groups: 3, phishing_campaigns: 1, phishing_security_tests: 2, training_campaigns: 1, training_enrollments: 30, store_purchases: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/users' && r.query.get('page') === '2' && r.query.get('per_page') === '500'));
    const [u] = await warehouse('SELECT job_title, email FROM raw.users WHERE id = 1');
    assert.deepEqual(u, { job_title: 'Lead', email: 'user0@example.com' });
    assert.equal(await n('SELECT clicked_count AS n FROM raw.phishing_security_tests WHERE pst_id = 101'), 29);
    assert.equal(await n("SELECT count(*) AS n FROM raw.training_enrollments WHERE user_email = 'user1@example.com' AND completion_date IS NOT NULL"), 1);
  },
});
