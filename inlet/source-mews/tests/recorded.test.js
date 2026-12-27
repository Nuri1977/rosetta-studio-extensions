'use strict';
// End to end against recorded Mews answers (tests/recorded/mewsApi.js, sample
// data written by hand in the shape of the Mews Connector API documentation,
// not captured from a real property): check, discover, a first sync into
// DuckDB in three-month windows (with one rate limit answer on the way), then
// changed reservations and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMewsApi, ORIGIN } = require('./recorded/mewsApi');
const connector = require('../main');

const DAY = 86400000;
const api = createMewsApi();
const config = { client_token: api.clientToken, access_token: ` ${api.accessToken} `, start_date: new Date(Date.now() - 320 * DAY).toISOString().slice(0, 10) };

runRecordedApiSuite({
  name: 'Mews',
  type: 'source-mews',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, access_token: 'wrong' },
  badMessage: /Mews refused the tokens \(Invalid AccessToken\.\)/,
  streams: ['reservations', 'customers', 'resources'],
  first: { reservations: 1300, customers: 40, resources: 3 },
  // From the newest change read: the last one again, the changed one and the new one.
  second: { reservations: 3, customers: 1, resources: 3 },
  after: async ({ n, warehouse, requests }) => {
    const r = requests.filter((x) => x.path.endsWith('/reservations/getAll/2023-06-06'));
    assert.ok(r.some((x) => x.body.Limitation.Cursor));
    assert.ok(r.every((x) => x.body.Client === 'Rosetta Inlet 1.0'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.reservations'), 1301);
    const [row] = await warehouse("SELECT state, account_id AS a, person_counts AS p FROM raw.reservations WHERE id = 'r-0001'");
    assert.equal(row.state, 'Started');
    assert.equal(row.a, 'c-1');
    const [c] = await warehouse("SELECT first_name AS f, nationality_code AS nc FROM raw.customers WHERE id = 'c-3'");
    assert.deepEqual({ ...c }, { f: 'Ana3', nc: 'MK' });
  },
});
