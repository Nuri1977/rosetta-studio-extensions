'use strict';
// End to end against recorded Guesty answers (tests/recorded/guestyApi.js,
// sample data written by hand in the shape of Guesty's Open API documentation,
// not captured from a real account): check, discover, a first sync into
// DuckDB (with one rate limit answer on the way), then changed reservations
// and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGuestyApi, ORIGIN } = require('./recorded/guestyApi');
const connector = require('../main');

const api = createGuestyApi();
const config = { client_id: ` ${api.id} `, client_secret: api.secret };

runRecordedApiSuite({
  name: 'Guesty',
  type: 'source-guesty',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, client_secret: 'wrong' },
  badMessage: /Guesty refused the credentials \(Client authentication failed\)/,
  streams: ['listings', 'reservations', 'guests'],
  first: { listings: 104, reservations: 120, guests: 30 },
  // Changed since the newest one read: the last one again, the changed one and the new one.
  second: { listings: 104, reservations: 3, guests: 30 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/listings' && r.query.get('skip') === '100'));
    assert.ok(requests.filter((r) => r.path === '/v1/reservations').every((r) => r.query.get('fields').includes('lastUpdatedAt')));
    assert.equal(await n('SELECT count(*) AS n FROM raw.reservations'), 121);
    const [r] = await warehouse("SELECT status, confirmation_code AS c, host_payout AS h FROM raw.reservations WHERE confirmation_code = 'GY-1'");
    assert.deepEqual({ ...r }, { status: 'canceled', c: 'GY-1', h: 130 });
    const [l] = await warehouse("SELECT city, base_price AS p, active FROM raw.listings WHERE nickname = 'L104'");
    assert.deepEqual({ ...l }, { city: 'Skopje', p: 70, active: false });
  },
});
