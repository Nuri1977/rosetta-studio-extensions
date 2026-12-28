'use strict';
// End to end against recorded Voximplant answers (tests/recorded/voximplantApi.js,
// sample data written by hand in the shape of the Voximplant API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// four new call sessions and a second sync from the saved start_date.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createVoximplantApi, ORIGIN } = require('./recorded/voximplantApi');
const connector = require('../main');

const api = createVoximplantApi();

runRecordedApiSuite({
  name: 'Voximplant',
  type: 'source-voximplant',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account_id: ' 4112 ', api_key: 'vox-key-1', start_date: '2026-05-01T00:00:00Z' },
  badConfig: { account_id: '4112', api_key: 'wrong' },
  badMessage: /Voximplant refused the account ID and API key \(Authorization failed\)/,
  streams: ['account', 'applications', 'users', 'phone_numbers', 'call_history', 'transactions'],
  first: { account: 1, applications: 2, users: 4, phone_numbers: 1, call_history: 1250, transactions: 6 },
  second: { account: 1, applications: 2, users: 4, phone_numbers: 1, call_history: 5, transactions: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/platform_api/GetCallHistory/' && r.query.get('from_date') === '2026-05-12 06:37:00'), 'reads from the saved start_date');
    assert.equal(await n('SELECT count(*) AS n FROM raw.call_history'), 1254);
    const [c] = await warehouse("SELECT strftime(start_date, '%Y-%m-%d %H:%M') AS s, calls->0->>'cost' AS k FROM raw.call_history WHERE call_session_history_id = 901252");
    assert.deepEqual({ ...c }, { s: '2026-05-12 07:16', k: '0.012' });
  },
});
