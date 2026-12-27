'use strict';
// End to end against recorded Wise answers (tests/recorded/wiseApi.js, sample
// data written by hand in the shape of the Wise Platform API, not captured from
// Wise): check, discover, a first sync of every stream into a DuckDB warehouse
// (with one rate limit answer on the way), then a new transfer and an older one
// that bounced back, and an incremental sync that reads from 14 days before the
// last transfer.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createWiseApi, ORIGIN } = require('./recorded/wiseApi');
const connector = require('../main');

const api = createWiseApi();

runRecordedApiSuite({
  name: 'Wise',
  type: 'source-wise',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_token: ` ${api.token} `, sandbox: true },
  badConfig: { api_token: 'wrong', sandbox: true },
  badMessage: /Wise refused the API token \(Invalid token\)/,
  streams: ['profiles', 'balances', 'transfers', 'recipients'],
  first: { profiles: 2, balances: 3, transfers: 150, recipients: 130 },
  // Profile 101: the transfers from 14 days before its last one (15, one a
  // day) and the new one; profile 202 has nothing that recent.
  second: { profiles: 2, balances: 3, transfers: 16, recipients: 130 },
  after: async ({ n, warehouse, requests }) => {
    const seeks = requests.filter((r) => r.path === '/v2/accounts' && r.query.get('profileId') === '101').map((r) => r.query.get('seekPosition'));
    assert.deepEqual(seeks, [null, '10200', null, '10200']);
    assert.equal(await n('SELECT count(*) AS n FROM raw.transfers'), 151);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transfers WHERE status = 'bounced_back'"), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.transfers WHERE status = 'processing' AND profile_id = 101"), 1);
    const [b] = await warehouse("SELECT amount, reserved_amount AS r, name FROM raw.balances WHERE id = 3");
    assert.deepEqual({ ...b }, { amount: 800, r: 0, name: 'Taxes' });
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'recipients'")).map((x) => x.c);
    assert.ok(!cols.includes('account_summary') && !cols.includes('details'));
  },
});
