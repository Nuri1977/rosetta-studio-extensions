'use strict';
// End to end against recorded Transifex answers (tests/recorded/transifexApi.js,
// sample data written by hand in the shape of Transifex's API reference, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// resource and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTransifexApi, ORIGIN } = require('./recorded/transifexApi');
const connector = require('../main');

const api = createTransifexApi();

runRecordedApiSuite({
  name: 'Transifex',
  type: 'source-transifex',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Transifex refused the API token \(Authorization header is invalid\)/,
  streams: ['organizations', 'projects', 'resources', 'resource_language_stats'],
  first: { organizations: 1, projects: 2, resources: 3, resource_language_stats: 240 },
  // No changed-since filter, so every stream is read whole again.
  second: { organizations: 1, projects: 2, resources: 4, resource_language_stats: 320 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/resource_language_stats' && r.query.get('page[cursor]') === '150' && r.query.get('filter[project]') === 'o:acme:p:web'));
    const [s] = await warehouse("SELECT resource_id AS r, language AS l, CAST(untranslated_strings AS INTEGER) AS u FROM raw.resource_language_stats WHERE id = 'o:acme:p:web:r:main:l:x3'");
    assert.deepEqual(s, { r: 'o:acme:p:web:r:main', l: 'l:x3', u: 23 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE organization_id = 'o:acme' AND source_language = 'l:en'"), 2);
  },
});
