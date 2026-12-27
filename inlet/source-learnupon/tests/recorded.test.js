'use strict';
// End to end against recorded LearnUpon answers (tests/recorded/learnuponApi.js,
// sample data written by hand in the shape of LearnUpon's API documentation,
// not captured from a real portal): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new user and a renamed course and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLearnuponApi, ORIGIN } = require('./recorded/learnuponApi');
const connector = require('../main');

const api = createLearnuponApi();

runRecordedApiSuite({
  name: 'LearnUpon',
  type: 'source-learnupon',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { portal: ' https://ACME.learnupon.com/ ', username: api.user, password: ` ${api.pass} ` },
  badConfig: { portal: 'acme', username: api.user, password: 'wrong' },
  badMessage: /LearnUpon \(acme\.learnupon\.com\) refused the API keys \(Invalid username or password\)/,
  streams: ['users', 'courses', 'enrollments', 'groups'],
  first: { users: 120, courses: 3, enrollments: 70, groups: 1 },
  second: { users: 121, courses: 3, enrollments: 70, groups: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/users' && r.query.get('page') === '3'), 'follows pages');
    const [e] = await warehouse('SELECT course_id AS c, enrollment_status AS s, score AS p FROM raw.enrollments WHERE id = 5001');
    assert.deepEqual({ ...e }, { c: 12n, s: 'completed', p: 88.5 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.courses WHERE name = 'Safety 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE json_extract_string(custom_data, '$.team') = 'Ops'"), 121);
  },
});
