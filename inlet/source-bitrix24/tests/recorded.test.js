'use strict';
// End to end against recorded Bitrix24 answers (tests/recorded/bitrix24Api.js,
// sample data written by hand in the shape of Bitrix24's REST documentation,
// not captured from a real portal): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then two changed deals and a new one and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createBitrix24Api, ORIGIN } = require('./recorded/bitrix24Api');
const connector = require('../main');

const api = createBitrix24Api();

runRecordedApiSuite({
  name: 'Bitrix24',
  type: 'source-bitrix24',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { webhook_url: ` ${api.webhook} `, start_date: '2025-01-01' },
  badConfig: { webhook_url: `${ORIGIN}/rest/1/wrong/` },
  badMessage: /Bitrix24 refused the webhook \(Invalid request credentials\)/,
  streams: ['deals', 'leads', 'contacts', 'companies', 'activities', 'tasks', 'users'],
  first: { deals: 120, leads: 7, contacts: 5, companies: 3, activities: 4, tasks: 6, users: 3 },
  second: { deals: 3, leads: 0, contacts: 0, companies: 0, activities: 0, tasks: 0, users: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/rest/1/abc123secret/crm.deal.list.json' && r.query.get('start') === '100'), 'pages with start');
    const [d] = await warehouse('SELECT opportunity AS o, company_id AS c, stage_id AS s FROM raw.deals WHERE id = 6');
    assert.deepEqual({ ...d }, { o: 1006, c: 1n, s: 'WON' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.deals'), 121);
    assert.equal(await n("SELECT count(*) AS n FROM raw.tasks WHERE responsible_id = 2"), 6);
  },
});
