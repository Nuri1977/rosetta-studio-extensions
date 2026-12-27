'use strict';
// End to end against a recorded ntfy server (tests/recorded/ntfyApi.js,
// sample data written by hand in the shape of ntfy's documentation, not
// captured from a real server): check, discover, a first sync of two topics
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// message, and a second sync that asks only for messages since the last one.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createNtfyApi, ORIGIN } = require('./recorded/ntfyApi');
const connector = require('../main');

const api = createNtfyApi();

runRecordedApiSuite({
  name: 'ntfy',
  type: 'source-ntfy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/`, topics: 'backups, alerts', access_token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, topics: 'backups', access_token: 'tk_wrong' },
  badMessage: /ntfy refused to let you read the topic backups/,
  streams: ['messages'],
  first: { messages: 5 },
  // Each topic is asked only for messages since its saved time (the last one again on alerts, plus the new one).
  second: { messages: 2 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/alerts/json' && /^\d+$/.test(r.query.get('since'))));
    const [m] = await warehouse("SELECT topic, title, priority::INTEGER AS priority, tags FROM raw.messages WHERE id = 'bac000000002'");
    assert.deepEqual({ ...m, tags: JSON.parse(m.tags) }, { topic: 'backups', title: null, priority: 5, tags: ['warning'] });
    const [n] = await warehouse('SELECT COUNT(*)::INTEGER AS n FROM raw.messages');
    assert.equal(n.n, 6);
  },
});
