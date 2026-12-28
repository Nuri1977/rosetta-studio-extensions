'use strict';
// End to end against recorded Userback answers (tests/recorded/userbackApi.js,
// sample data written by hand in the shape of Userback's API reference, not
// captured from a real workspace): check, discover, a first sync of both
// streams into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited feedback item and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUserbackApi, ORIGIN } = require('./recorded/userbackApi');
const connector = require('../main');

const api = createUserbackApi();

runRecordedApiSuite({
  name: 'Userback',
  type: 'source-userback',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.key} ` },
  badConfig: { api_token: 'wrong' },
  badMessage: /Userback refused the API token \(Invalid API token\)/,
  streams: ['feedback', 'projects'],
  first: { feedback: 123, projects: 3 },
  second: { feedback: 124, projects: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/1.0/feedback' && r.query.get('page') === '3'), 'reads every page');
    const [f] = await warehouse("SELECT feedback_type AS t, workflow AS w, workflow_id AS wi, priority AS p, json_extract_string(location, '$.city') AS c FROM raw.feedback WHERE feedback_key = 'APP-2'");
    assert.deepEqual({ ...f }, { t: 'Bug', w: 'In progress', wi: 2n, p: 'neutral', c: 'Skopje' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.feedback WHERE title = 'Feedback 2, edited'"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.projects WHERE is_archived'), 1);
  },
});
