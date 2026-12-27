'use strict';
// End to end against recorded Breeze ChMS answers (tests/recorded/breezeApi.js,
// sample data written by hand in the shape of Breeze's API documentation, not
// captured from a real database): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new person and a renamed tag and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBreezeApi, ORIGIN } = require('./recorded/breezeApi');
const connector = require('../main');

const api = createBreezeApi();

runRecordedApiSuite({
  name: 'Breeze ChMS',
  type: 'source-breeze-chms',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: ' Grace.breezechms.com ', api_key: ` ${api.key} `, start_date: '2026-01-01' },
  badConfig: { subdomain: 'grace', api_key: 'wrong' },
  badMessage: /Breeze \(grace\.breezechms\.com\) refused the API key \(Invalid API key\)/,
  streams: ['people', 'tags', 'events', 'funds', 'contributions'],
  first: { people: 520, tags: 2, events: 4, funds: 1, contributions: 6 },
  second: { people: 521, tags: 2, events: 4, funds: 1, contributions: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/people' && r.query.get('offset') === '500'), 'follows offset');
    assert.ok(requests.some((r) => r.path === '/api/events' && r.query.get('start') === '2026-01-01'), 'windows from the start date');
    const [c] = await warehouse("SELECT person_id AS p, amount AS a, json_extract_string(funds, '$[0].name') AS f FROM raw.contributions WHERE payment_id = '901'");
    assert.deepEqual({ ...c }, { p: '1001', a: 25, f: 'General' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.tags WHERE name = 'Tag 1, renamed'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.people WHERE json_extract_string(details, '$.email') = 'ruth7@grace.example'"), 1);
  },
});
