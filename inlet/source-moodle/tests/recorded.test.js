'use strict';
// End to end against recorded Moodle answers (tests/recorded/moodleApi.js,
// sample data written by hand in the shape of Moodle's web service
// documentation, not captured from a real site): check, discover, a first sync
// of every stream into a DuckDB warehouse (with one rate limit answer on the
// way), then a new course and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMoodleApi, ORIGIN } = require('./recorded/moodleApi');
const connector = require('../main');

const api = createMoodleApi();

runRecordedApiSuite({
  name: 'Moodle',
  type: 'source-moodle',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}//`, token: ` ${api.key} ` },
  badConfig: { site_url: ORIGIN, token: 'wrong' },
  badMessage: /Moodle refused the request: Invalid token - token not found/,
  streams: ['courses', 'categories', 'users'],
  first: { courses: 31, categories: 2, users: 2 },
  // No incremental reads: every stream is read whole again, with the new course.
  second: { courses: 32, categories: 2, users: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.query.get('wsfunction') === 'core_course_get_categories' && r.query.get('wstoken') === api.key));
    assert.equal(await n("SELECT count(*) AS n FROM raw.courses WHERE format = 'site'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.courses WHERE visible = 0'), 1);
    const [c] = await warehouse(`SELECT categoryid::INT AS cat, epoch(startdate)::BIGINT AS s FROM raw.courses WHERE shortname = 'C1'`);
    assert.deepEqual({ ...c }, { cat: 2, s: BigInt(Date.UTC(2026, 0, 2) / 1000) });
    const [k] = await warehouse("SELECT parent::INT AS p, path, depth::INT AS d FROM raw.categories WHERE id = 3");
    assert.deepEqual({ ...k }, { p: 2, path: '/2/3', d: 2 });
    const [u] = await warehouse("SELECT suspended, department, lastaccess IS NULL OR epoch(lastaccess) = 0 AS never FROM raw.users WHERE username = 'student1'");
    assert.deepEqual({ ...u }, { suspended: true, department: 'Physics', never: true });
  },
});
