'use strict';
// End to end against recorded Novu answers (tests/recorded/novuApi.js, sample
// data written by hand in the shape of Novu's API reference, not captured from
// a real account): check, discover, a first sync of every stream into a DuckDB
// warehouse (with one rate limit answer on the way), then a new subscriber and
// a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNovuApi, ORIGIN } = require('./recorded/novuApi');
const connector = require('../main');

const api = createNovuApi();

runRecordedApiSuite({
  name: 'Novu',
  type: 'source-novu',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, region: 'us' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Novu refused the secret key \(API Key not found\)/,
  streams: ['subscribers', 'workflows', 'topics', 'notifications'],
  first: { subscribers: 120, workflows: 2, topics: 1, notifications: 3 },
  // No incremental reads: every stream is read whole again, with the new subscriber.
  second: { subscribers: 121, workflows: 2, topics: 1, notifications: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/subscribers' && r.query.get('page') === '1'));
    assert.ok(requests.some((r) => r.path === '/v1/subscribers' && r.query.get('page') === '0'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.subscribers WHERE json_extract_string(data, '$.plan') = 'pro'"), 60);
    const [w] = await warehouse("SELECT draft, json_extract_string(triggers, '$[0].identifier') AS t FROM raw.workflows WHERE id = '64wf2'");
    assert.deepEqual({ ...w }, { draft: true, t: 'workflow-2' });
    const [x] = await warehouse("SELECT subscriber_id AS s, template_id AS t, transaction_id AS tx FROM raw.notifications WHERE id = '64nt2'");
    assert.deepEqual({ ...x }, { s: '64sub0002', t: '64wf1', tx: 'tx-2' });
  },
});
