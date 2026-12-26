'use strict';
// End to end against recorded Formbricks answers
// (tests/recorded/formbricksApi.js, sample data written by hand in the shape
// of Formbricks' API reference, not captured from a real environment): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new response and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createFormbricksApi, ORIGIN } = require('./recorded/formbricksApi');
const connector = require('../main');

const api = createFormbricksApi();

runRecordedApiSuite({
  name: 'Formbricks',
  type: 'source-formbricks',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ' fb_recorded_key ', api_host: 'https://forms.example.com/' },
  badConfig: { api_key: 'fb_wrong', api_host: 'https://forms.example.com' },
  badMessage: /Formbricks refused the API key \(Not authenticated\)/,
  streams: ['surveys', 'responses', 'action_classes'],
  first: { surveys: 2, responses: 230, action_classes: 1 },
  // No changed-since filter, so every stream is read whole again; the new
  // response comes first, so the last page holds one more.
  second: { surveys: 2, responses: 231, action_classes: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/management/responses' && r.query.get('skip') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.responses'), 231);
    const [r] = await warehouse("SELECT survey_id AS s, finished AS f, contact_id AS c, json_extract(data, '$.q_score')::INTEGER AS q FROM raw.responses WHERE id = 'rsp_7'");
    assert.deepEqual({ ...r }, { s: 'sv_nps', f: true, c: 'ct_7', q: 7 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.responses WHERE survey_id = 'sv_exit'"), 58);
  },
});
