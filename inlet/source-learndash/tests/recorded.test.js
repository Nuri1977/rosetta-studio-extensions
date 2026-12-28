'use strict';
// End to end against recorded LearnDash answers (tests/recorded/learndashApi.js,
// sample data written by hand in the shape of LearnDash's REST API
// documentation, not captured from a real site): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new course and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createLearndashApi, ORIGIN } = require('./recorded/learndashApi');
const connector = require('../main');

const api = createLearndashApi();

runRecordedApiSuite({
  name: 'LearnDash',
  type: 'source-learndash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}/wp-admin/`, username: api.user, application_password: ` ${api.password} ` },
  badConfig: { site_url: ORIGIN, username: api.user, application_password: 'wrong' },
  badMessage: /LearnDash \(academy\.example\.com\) refused the sign-in \(The provided password is an invalid application password\.\)/,
  streams: ['courses', 'lessons', 'topics', 'quizzes', 'groups'],
  first: { courses: 230, lessons: 1, topics: 1, quizzes: 1, groups: 1 },
  // No incremental reads: every stream is read whole again, with the new course.
  second: { courses: 231, lessons: 1, topics: 1, quizzes: 1, groups: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/wp-json/ldlms/v2/sfwd-courses' && r.query.get('page') === '3' && r.query.get('status') === 'any'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.courses WHERE status = 'draft'"), 1);
    const [c] = await warehouse(`SELECT title, price_type AS p, price_type_paynow_price AS pr, certificate::INT AS cert, epoch_ms(created_at) = ${Date.UTC(2026, 0, 1, 1)} AS t FROM raw.courses WHERE id = 101`);
    assert.deepEqual({ ...c }, { title: 'sfwd-courses 1', p: 'paynow', pr: '49', cert: 900, t: true });
    const [tp] = await warehouse('SELECT course::INT AS c, lesson::INT AS l FROM raw.topics WHERE id = 3001');
    assert.deepEqual({ ...tp }, { c: 101, l: 2001 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.lessons WHERE is_sample AND course = 101'), 1);
  },
});
