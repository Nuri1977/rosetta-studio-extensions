'use strict';
// End to end against recorded Edlink answers (tests/recorded/edlinkApi.js,
// sample data written by hand in the shape of Edlink's API reference, not
// captured from a real integration): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited person and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEdlinkApi, ORIGIN } = require('./recorded/edlinkApi');
const connector = require('../main');

const api = createEdlinkApi();

runRecordedApiSuite({
  name: 'Edlink',
  type: 'source-edlink',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.key} `, page_size: 100 },
  badConfig: { access_token: 'wrong' },
  badMessage: /Edlink refused the access token \(Invalid integration token\)/,
  streams: ['districts', 'schools', 'classes', 'people', 'enrollments'],
  first: { districts: 1, schools: 2, classes: 3, people: 250, enrollments: 250 },
  second: { districts: 1, schools: 2, classes: 3, people: 251, enrollments: 251 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/graph/people' && r.query.get('$cursor') === '100.200'), 'follows $next');
    const [p] = await warehouse("SELECT json_extract_string(roles, '$[0]') AS r, graduation_year AS g, json_extract_string(identifiers, '$[0].value') AS s FROM raw.people WHERE email = 's5@valley.example.edu'");
    assert.deepEqual({ ...p }, { r: 'student', g: 2029n, s: 'S5' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.people WHERE display_name = 'Student 4, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.enrollments WHERE role = 'teacher' AND \"primary\""), 3);
    assert.equal(await n("SELECT count(*) AS n FROM raw.classes WHERE state = 'archived'"), 1);
  },
});
