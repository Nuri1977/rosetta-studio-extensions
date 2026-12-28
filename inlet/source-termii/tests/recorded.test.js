'use strict';
// End to end against recorded Termii answers (tests/recorded/termiiApi.js,
// sample data written by hand in the shape of the Termii API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// four new messages and a second full read.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTermiiApi, ORIGIN, KEY } = require('./recorded/termiiApi');
const connector = require('../main');

const api = createTermiiApi();

runRecordedApiSuite({
  name: 'Termii',
  type: 'source-termii',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Termii refused the API key/,
  streams: ['balance', 'messages', 'sender_ids', 'phonebooks', 'contacts'],
  first: { balance: 1, messages: 60, sender_ids: 17, phonebooks: 2, contacts: 20 },
  second: { balance: 1, messages: 64, sender_ids: 17, phonebooks: 2, contacts: 20 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/sender-id' && r.query.get('page') === '2'), 'reads the second page of sender IDs');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 64);
    const [c] = await warehouse("SELECT phonebook_id AS p, strftime(create_at, '%Y-%m-%d %H:%M') AS d FROM raw.contacts WHERE id = 201");
    assert.deepEqual({ ...c }, { p: 'pb2', d: '2026-05-01 00:04' });
  },
});
