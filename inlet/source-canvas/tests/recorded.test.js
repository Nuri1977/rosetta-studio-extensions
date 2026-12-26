'use strict';
// End to end against recorded Canvas LMS answers (tests/recorded/canvasApi.js,
// sample data written by hand in the shape of Instructure's API documentation,
// not captured from a real school): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer, an HTTP 403 as
// Canvas sends it, on the way), then a new enrollment and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCanvasApi, ORIGIN } = require('./recorded/canvasApi');
const connector = require('../main');

const api = createCanvasApi();

runRecordedApiSuite({
  name: 'Canvas LMS',
  type: 'source-canvas',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/v1/ `, access_token: ` ${api.token} ` },
  badConfig: { base_url: ORIGIN, access_token: 'wrong' },
  badMessage: /Canvas refused the access token \(Invalid access token\.\)/,
  streams: ['accounts', 'courses', 'users', 'enrollments'],
  first: { accounts: 1, courses: 2, users: 140, enrollments: 4 },
  // No changed-since filter, so every stream is read whole again.
  second: { accounts: 1, courses: 2, users: 140, enrollments: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/accounts/1/users' && r.query.get('page') === '2' && r.query.get('per_page') === '100'));
    assert.ok(requests.some((r) => r.path === '/api/v1/accounts/1/courses' && r.query.get('include[]') === 'total_students'));
    const [e] = await warehouse('SELECT type, current_score AS s, final_grade AS g FROM raw.enrollments WHERE id = 3');
    assert.deepEqual(e, { type: 'StudentEnrollment', s: 82, g: 'C' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.enrollments WHERE current_score IS NULL'), 1);
  },
});
