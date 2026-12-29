'use strict';
// End to end against recorded Clever answers (tests/recorded/cleverApi.js,
// sample data written by hand in the shape of Clever's API documentation, not
// captured from a real district): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createCleverApi, ORIGIN } = require('./recorded/cleverApi');
const connector = require('../main');

const api = createCleverApi();

runRecordedApiSuite({
  name: 'Clever',
  type: 'source-clever',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { district_token: ` ${api.key} `, page_size: 100 },
  badConfig: { district_token: 'wrong' },
  badMessage: /Clever refused the district token \(Unauthorized\)/,
  streams: ['districts', 'schools', 'users', 'sections', 'courses', 'terms'],
  first: { districts: 1, schools: 2, users: 250, sections: 3, courses: 1, terms: 1 },
  second: { districts: 1, schools: 2, users: 251, sections: 3, courses: 1, terms: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v3.0/users' && r.query.get('starting_after') === `b${'199'.padStart(23, '0')}`), 'pages after the last id');
    const [u] = await warehouse("SELECT first_name AS f, json_extract_string(roles, '$.student.grade') AS g FROM raw.users WHERE email = 'u5@valley.example.edu'");
    assert.deepEqual({ ...u }, { f: 'User', g: '9' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = '4, renamed'"), 1);
    assert.equal(await n('SELECT json_array_length(students) AS n FROM raw.sections WHERE period = \'1\''), 2);
    assert.equal(await n("SELECT count(*) AS n FROM raw.terms WHERE end_date = DATE '2026-12-20'"), 1);
  },
});
