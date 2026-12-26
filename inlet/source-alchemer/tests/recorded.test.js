'use strict';
// End to end against recorded Alchemer answers (tests/recorded/alchemerApi.js,
// sample data written by hand in the shape of Alchemer's API v5 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new response and a second sync that asks only for recent responses.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createAlchemerApi, ORIGIN } = require('./recorded/alchemerApi');
const connector = require('../main');

const api = createAlchemerApi();

runRecordedApiSuite({
  name: 'Alchemer',
  type: 'source-alchemer',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, api_token_secret: api.secret, data_center: 'us' },
  badConfig: { api_token: 'wrong', api_token_secret: 'wrong' },
  badMessage: /Alchemer refused the API token \(Invalid API token or secret\)/,
  streams: ['surveys', 'survey_responses', 'contact_lists'],
  first: { surveys: 2, survey_responses: 1052, contact_lists: 1 },
  // Only responses from the saved cursor on: the last one seen again, and the new one.
  second: { surveys: 2, survey_responses: 2, contact_lists: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v5/survey/7100001/surveyresponse' && r.query.get('page') === '3'));
    assert.ok(requests.some((r) => r.query.get('filter[field][0]') === 'date_submitted'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.survey_responses WHERE status = 'Partial'"), 54);
    const [r] = await warehouse("SELECT survey_id AS s, strftime(date_submitted AT TIME ZONE 'UTC', '%H:%M') AS t FROM raw.survey_responses WHERE survey_id = '7100002' AND id = '2'");
    assert.deepEqual({ ...r }, { s: '7100002', t: '05:01' });
  },
});
