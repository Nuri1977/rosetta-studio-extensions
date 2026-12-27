'use strict';
// End to end against recorded Enchant answers (tests/recorded/enchantApi.js,
// sample data written by hand in the shape of Enchant's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new and an edited ticket and an incremental sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createEnchantApi, ORIGIN } = require('./recorded/enchantApi');
const connector = require('../main');

const api = createEnchantApi();

runRecordedApiSuite({
  name: 'Enchant',
  type: 'source-enchant',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { site: ' acme.enchant.com ', api_token: ` ${api.token} ` },
  badConfig: { site: 'acme', api_token: 'wrong' },
  badMessage: /Enchant refused the API token for acme \(Invalid token\)/,
  streams: ['tickets', 'customers', 'users', 'inboxes', 'labels'],
  first: { tickets: 230, customers: 50, users: 1, inboxes: 1, labels: 2 },
  second: { tickets: 3, customers: 50, users: 1, inboxes: 1, labels: 2 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/tickets' && r.query.get('since_updated_at') && r.query.get('sort') === 'updated_at'), 'reads changed tickets only');
    assert.ok(requests.some((r) => r.path === '/api/v1/tickets' && r.query.get('page') === '3'), 'pages with page');
    const [t] = await warehouse("SELECT subject AS s, state AS st, customer_id AS c FROM raw.tickets WHERE id = 'tk1003'");
    assert.deepEqual({ ...t }, { s: 'Question 3, renamed', st: 'open', c: 'cu3' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.tickets'), 231);
    assert.equal(await n("SELECT count(*) AS n FROM raw.customers WHERE json_extract_string(contacts, '$[0].type') = 'email'"), 50);
  },
});
