'use strict';
// End to end against recorded Skilljar answers (tests/recorded/skilljarApi.js,
// sample data written by hand in the shape of Skilljar's API reference, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited user and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSkilljarApi, ORIGIN } = require('./recorded/skilljarApi');
const connector = require('../main');

const api = createSkilljarApi();

runRecordedApiSuite({
  name: 'Skilljar',
  type: 'source-skilljar',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Skilljar refused the API key \(Invalid token\.\)/,
  streams: ['users', 'courses', 'domains', 'published_courses'],
  first: { users: 215, courses: 4, domains: 2, published_courses: 4 },
  second: { users: 216, courses: 4, domains: 2, published_courses: 4 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/users/' && r.query.get('page') === '3'), 'follows the next links');
    const [p] = await warehouse("SELECT domain AS d, course_id AS c, price_amount AS a, price_currency AS cur FROM raw.published_courses WHERE id = 'p2'");
    assert.deepEqual({ ...p }, { d: 'academy.example.com', c: 'c2', a: 49, cur: 'USD' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.published_courses WHERE domain = 'partners.example.com' AND offer_id IS NULL"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE last_name = '1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE json_extract_string(custom_attributes, '$.team') = 'Sales'"), 108);
  },
});
