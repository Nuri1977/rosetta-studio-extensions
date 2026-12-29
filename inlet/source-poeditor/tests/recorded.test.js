'use strict';
// End to end against recorded POEditor answers (tests/recorded/poeditorApi.js,
// sample data written by hand in the shape of POEditor's API v2
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new term and a finished language, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPoeditorApi, ORIGIN } = require('./recorded/poeditorApi');
const connector = require('../main');

const api = createPoeditorApi();

runRecordedApiSuite({
  name: 'POEditor',
  type: 'source-poeditor',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /POEditor refused the API token \(Invalid API Token\)/,
  streams: ['projects', 'languages', 'terms', 'contributors'],
  first: { projects: 3, languages: 9, terms: 450, contributors: 2 },
  second: { projects: 3, languages: 9, terms: 451, contributors: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/terms/list' && r.body && r.body.id === '400003'), 'reads each project');
    const [l] = await warehouse("SELECT percentage FROM raw.languages WHERE project_id = 400002 AND code = 'de'");
    assert.equal(l.percentage, 100);
    const [t] = await warehouse("SELECT context, updated FROM raw.terms WHERE project_id = 400001 AND term = 'screen.label_10'");
    assert.deepEqual({ ...t }, { context: 'button', updated: null });
  },
});
