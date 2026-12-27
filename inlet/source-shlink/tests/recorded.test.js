'use strict';
// End to end against recorded Shlink answers (tests/recorded/shlinkApi.js,
// sample data written by hand in the shape of Shlink's API v3 documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then new visits and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createShlinkApi, ORIGIN, KEY } = require('./recorded/shlinkApi');
const connector = require('../main');

const api = createShlinkApi();

runRecordedApiSuite({
  name: 'Shlink',
  type: 'source-shlink',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: `${ORIGIN}/rest/v3/`, api_key: ` ${KEY} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Shlink refused the API key \(Provided API key does not exist or is invalid\.\)/,
  streams: ['short_urls', 'visits', 'tags', 'domains'],
  first: { short_urls: 111, visits: 132, tags: 1, domains: 2 },
  // Only the two new visits.
  second: { short_urls: 111, visits: 2, tags: 1, domains: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/rest/v3/short-urls/c1/visits' && r.query.get('page') === '2'));
    assert.ok(requests.some((r) => r.path === '/rest/v3/short-urls/c200/visits' && r.query.get('domain') === 'go.example.com'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.visits'), 134);
    assert.equal(await n('SELECT count(*) AS n FROM raw.visits WHERE potential_bot'), 13);
    const [v] = await warehouse("SELECT short_url AS u, city_name AS c, latitude AS l FROM raw.visits WHERE short_code = 'c200'");
    assert.deepEqual({ ...v }, { u: 'https://go.example.com/c200', c: 'Skopje', l: 42 });
    const [s] = await warehouse("SELECT visits_total AS t, max_visits AS m, json_array_length(tags) AS g FROM raw.short_urls WHERE short_code = 'c1'");
    assert.deepEqual({ ...s }, { t: 132n, m: null, g: 1n });
  },
});
