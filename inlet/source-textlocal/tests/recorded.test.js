'use strict';
// End to end against recorded Textlocal answers (tests/recorded/textlocalApi.js,
// sample data written by hand in the shape of the Textlocal API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// seven new sent messages and a second sync from the saved datetime.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTextlocalApi, ORIGIN, KEY } = require('./recorded/textlocalApi');
const connector = require('../main');

const api = createTextlocalApi();

runRecordedApiSuite({
  name: 'Textlocal',
  type: 'source-textlocal',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${KEY} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Textlocal refused the API key \(Invalid login details\)/,
  streams: ['messages', 'groups', 'contacts', 'inboxes', 'inbox_messages', 'templates'],
  first: { messages: 1300, groups: 2, contacts: 1008, inboxes: 1, inbox_messages: 4, templates: 1 },
  second: { messages: 8, groups: 2, contacts: 1008, inboxes: 1, inbox_messages: 4, templates: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/get_history_api/' && r.query.get('min_time') === String(Date.UTC(2026, 4, 1) / 1000 + 1299 * 1200)), 'reads from the saved datetime');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 1307);
    const [c] = await warehouse("SELECT first_name AS f FROM raw.contacts WHERE group_id = '11' AND number = '447711001004'");
    assert.deepEqual({ ...c }, { f: 'Sam1004' });
  },
});
