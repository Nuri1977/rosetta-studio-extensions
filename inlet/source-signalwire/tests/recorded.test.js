'use strict';
// End to end against recorded SignalWire answers (tests/recorded/signalwireApi.js,
// sample data written by hand in the shape of the SignalWire API documentation,
// not captured from a real project): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// five new messages and a second sync back to the saved day.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createSignalwireApi, ORIGIN, PROJECT } = require('./recorded/signalwireApi');
const connector = require('../main');

const api = createSignalwireApi();

runRecordedApiSuite({
  name: 'SignalWire',
  type: 'source-signalwire',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { space: 'https://Acme.signalwire.com/', project_id: ` ${PROJECT} `, api_token: 'PTsw-token' },
  badConfig: { space: 'acme', project_id: PROJECT, api_token: 'wrong' },
  badMessage: /SignalWire refused the Project ID and API token/,
  streams: ['messages', 'calls', 'phone_numbers', 'recordings', 'applications'],
  first: { messages: 1200, calls: 50, phone_numbers: 3, recordings: 4, applications: 2 },
  second: { messages: 25, calls: 1, phone_numbers: 3, recordings: 4, applications: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/Messages.json') && r.query.get('DateSent>') === '2026-05-30'), 'reads back to the saved day');
    assert.equal(await n('SELECT count(*) AS n FROM raw.messages'), 1205);
    const [m] = await warehouse("SELECT strftime(date_sent, '%Y-%m-%d %H:%M') AS d, num_segments::INT AS s FROM raw.messages WHERE sid = 'SM1202'");
    assert.deepEqual({ ...m }, { d: '2026-05-31 02:24', s: 1 });
  },
});
