'use strict';
// End to end against recorded Rebrandly answers
// (tests/recorded/rebrandlyApi.js, sample data written by hand in the shape of
// Rebrandly's API reference, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new link and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRebrandlyApi, ORIGIN } = require('./recorded/rebrandlyApi');
const connector = require('../main');

const api = createRebrandlyApi();

runRecordedApiSuite({
  name: 'Rebrandly',
  type: 'source-rebrandly',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Rebrandly refused the API key \(Invalid API key\)/,
  streams: ['links', 'domains', 'tags', 'workspaces'],
  first: { links: 60, domains: 2, tags: 1, workspaces: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { links: 61, domains: 2, tags: 1, workspaces: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/links' && r.query.get('last') === 'l35'));
    const [l] = await warehouse("SELECT domain_name AS d, clicks::INTEGER AS c, last_click_at IS NULL AS u FROM raw.links WHERE id = 'l0'");
    assert.deepEqual(l, { d: 'go.example.com', c: 0, u: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.links WHERE favourite'), 7);
  },
});
