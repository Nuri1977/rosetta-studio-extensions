'use strict';
// End to end against recorded Textmagic answers (tests/recorded/
// textmagicApi.js, sample data written by hand in the shape of Textmagic's API
// documentation, not captured from a real account): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then a new reply and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTextmagicApi, ORIGIN } = require('./recorded/textmagicApi');
const connector = require('../main');

const api = createTextmagicApi();

runRecordedApiSuite({
  name: 'Textmagic',
  type: 'source-textmagic',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { username: api.user, api_key: ` ${api.key} ` },
  badConfig: { username: api.user, api_key: 'wrong' },
  badMessage: /Textmagic refused the username or API key \(Unauthorized\)/,
  streams: ['messages', 'replies', 'sessions', 'contacts', 'lists'],
  first: { messages: 130, replies: 1, sessions: 1, contacts: 2, lists: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { messages: 130, replies: 2, sessions: 1, contacts: 2, lists: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v2/messages' && r.query.get('page') === '2'));
    assert.ok(!requests.some((r) => r.path === '/api/v2/messages' && r.query.get('page') === '3'));
    const [c] = await warehouse('SELECT country_name AS c, blocked AS b FROM raw.contacts WHERE id = 32');
    assert.deepEqual(c, { c: 'United States', b: true });
    assert.equal(await n("SELECT count(*) AS n FROM raw.messages WHERE status = 'f' AND message_time IS NOT NULL"), 13);
  },
});
