'use strict';
// End to end against recorded TalentLMS answers (tests/recorded/talentlmsApi.js,
// sample data written by hand in the shape of TalentLMS's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new learner and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTalentlmsApi, ORIGIN } = require('./recorded/talentlmsApi');
const connector = require('../main');

const api = createTalentlmsApi();

runRecordedApiSuite({
  name: 'TalentLMS',
  type: 'source-talentlms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { domain: ' https://acme.talentlms.com/ ', api_key: ` ${api.token} ` },
  badConfig: { domain: 'acme', api_key: 'wrong' },
  badMessage: /TalentLMS refused the API key \(Invalid API key provided\)/,
  streams: ['users', 'courses', 'user_courses', 'groups', 'branches', 'categories'],
  first: { users: 3, courses: 3, user_courses: 3, groups: 1, branches: 1, categories: 2 },
  // Lists come whole, so every stream is read whole again.
  second: { users: 4, courses: 3, user_courses: 4, groups: 1, branches: 1, categories: 2 },
  after: async ({ n, warehouse }) => {
    const [e] = await warehouse('SELECT completion_percentage AS p, total_time_seconds AS s FROM raw.user_courses WHERE user_id = 2 AND course_id = 101');
    assert.deepEqual({ p: Number(e.p), s: Number(e.s) }, { p: 100, s: 3900 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.users WHERE last_updated_at IS NOT NULL'), 4);
    assert.equal(await n('SELECT count(*) AS n FROM raw.courses WHERE category_id IS NULL'), 1);
  },
});
