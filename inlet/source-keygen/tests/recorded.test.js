'use strict';
// End to end against recorded Keygen answers (tests/recorded/keygenApi.js,
// sample data written by hand in the shape of the Keygen API reference, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new license and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKeygenApi, ORIGIN, ACCOUNT } = require('./recorded/keygenApi');
const connector = require('../main');

const api = createKeygenApi();

runRecordedApiSuite({
  name: 'Keygen',
  type: 'source-keygen',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { account_id: ` ${ACCOUNT} `, api_token: api.token },
  badConfig: { account_id: ACCOUNT, api_token: 'wrong' },
  badMessage: /Keygen refused the token \(Token format is invalid/,
  streams: ['products', 'policies', 'licenses', 'machines', 'users'],
  first: { products: 1, policies: 1, licenses: 130, machines: 1, users: 1 },
  second: { products: 1, policies: 1, licenses: 131, machines: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path.endsWith('/licenses') && r.query.get('page[number]') === '2'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.licenses WHERE status = 'EXPIRED'"), 19);
    const [l] = await warehouse("SELECT policy_id AS p, owner_id AS o, max_machines AS m, json_extract(metadata, '$.seat')::INT AS s FROM raw.licenses WHERE id = 'lic-1'");
    assert.deepEqual({ ...l }, { p: 'pol-1', o: 'user-1', m: 3n, s: 1 });
    const [m] = await warehouse('SELECT license_id AS l, heartbeat_status AS h FROM raw.machines');
    assert.deepEqual({ ...m }, { l: 'lic-1', h: 'NOT_STARTED' });
  },
});
