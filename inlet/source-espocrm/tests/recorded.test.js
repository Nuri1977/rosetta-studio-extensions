'use strict';
// End to end against recorded EspoCRM answers (tests/recorded/espocrmApi.js,
// sample data written by hand in the shape of EspoCRM's API documentation,
// not captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new case and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEspocrmApi, ORIGIN } = require('./recorded/espocrmApi');
const connector = require('../main');

const api = createEspocrmApi();

runRecordedApiSuite({
  name: 'EspoCRM',
  type: 'source-espocrm',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site_url: `${ORIGIN}/ `, api_key: ` ${api.key} ` },
  badConfig: { site_url: ORIGIN, api_key: 'wrong' },
  badMessage: /EspoCRM refused the API key/,
  streams: ['accounts', 'contacts', 'leads', 'opportunities', 'cases'],
  first: { accounts: 250, contacts: 2, leads: 1, opportunities: 1, cases: 1 },
  // No changed-since filter here, so every stream is read whole again.
  second: { accounts: 250, contacts: 2, leads: 1, opportunities: 1, cases: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/Account' && r.query.get('offset') === '200'));
    const [o] = await warehouse("SELECT amount, amount_currency AS c, close_date::VARCHAR AS d FROM raw.opportunities WHERE id = 'opp1'");
    assert.deepEqual({ ...o, amount: Number(o.amount) }, { amount: 12000.5, c: 'EUR', d: '2027-02-01' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.accounts WHERE modified_at > created_at'), 250);
  },
});
