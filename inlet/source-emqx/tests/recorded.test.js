'use strict';
// End to end against recorded EMQX answers (tests/recorded/emqxApi.js, sample
// data written by hand in the shape of EMQX's REST API reference, not captured
// from a real broker): check, discover, a first sync of every stream into a
// DuckDB warehouse (three pages of clients and of subscriptions, with one 503
// answer on the way), then clients that left and joined, a rule switched off
// and a cleared alarm, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEmqxApi, ORIGIN } = require('./recorded/emqxApi');
const connector = require('../main');

const api = createEmqxApi();

runRecordedApiSuite({
  name: 'EMQX',
  type: 'source-emqx',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v5/`, api_key: ` ${api.key} `, secret_key: api.secret },
  badConfig: { url: ORIGIN, api_key: api.key, secret_key: 'wrong' },
  badMessage: /EMQX refused the API key \(Check api_key\/api_secret\)/,
  streams: ['nodes', 'clients', 'subscriptions', 'topics', 'rules', 'alarms'],
  first: { nodes: 2, clients: 215, subscriptions: 215, topics: 3, rules: 1, alarms: 1 },
  second: { nodes: 2, clients: 211, subscriptions: 211, topics: 3, rules: 1, alarms: 0 },
  after: async ({ warehouse, n }) => {
    assert.equal(await n('SELECT count(*) AS n FROM raw.clients'), 211);
    assert.equal(await n("SELECT count(*) AS n FROM raw.clients WHERE clientid = 'sensor-0001'"), 0);
    const [r] = await warehouse("SELECT enable, from_topics->>0 AS topic FROM raw.rules WHERE id = 'rule_temp'");
    assert.deepEqual(r, { enable: false, topic: 'sensors/+/data' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.subscriptions WHERE qos = 1"), 211);
  },
});
