'use strict';
// End to end against recorded Wootric answers (tests/recorded/wootricApi.js,
// sample data written by hand in the shape of Wootric's API documentation, not
// captured from a real account): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// response and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWootricApi, ORIGIN } = require('./recorded/wootricApi');
const connector = require('../main');

const api = createWootricApi();

runRecordedApiSuite({
  name: 'Wootric',
  type: 'source-wootric',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { client_id: api.id, client_secret: ` ${api.secret} `, start_date: '2025-06-01' },
  badConfig: { client_id: api.id, client_secret: 'wrong' },
  badMessage: /Client authentication failed/,
  streams: ['end_users', 'responses', 'declines'],
  first: { end_users: 80, responses: 120, declines: 10 },
  second: { end_users: 1, responses: 2, declines: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/responses' && r.query.get('page') === '2'), 'pages with page');
    assert.equal(await n('SELECT count(*) AS n FROM raw.responses'), 121);
    const [r] = await warehouse('SELECT score, text FROM raw.responses WHERE id = 1120');
    assert.deepEqual({ ...r }, { score: 10n, text: 'Edited later' });
  },
});
