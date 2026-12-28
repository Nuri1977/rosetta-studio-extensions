'use strict';
// End to end against recorded Hostaway answers (tests/recorded/hostawayApi.js,
// sample data written by hand in the shape of Hostaway's API documentation,
// not captured from a real account): check, discover, a first sync into
// DuckDB (with one rate limit answer on the way), then changed reservations
// and a second sync. Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHostawayApi, ORIGIN } = require('./recorded/hostawayApi');
const connector = require('../main');

const api = createHostawayApi();
const config = { account_id: ` ${api.id} `, api_key: api.key };

runRecordedApiSuite({
  name: 'Hostaway',
  type: 'source-hostaway',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config,
  badConfig: { ...config, api_key: 'wrong' },
  badMessage: /Hostaway refused the credentials \(Client authentication failed\)/,
  streams: ['listings', 'reservations', 'conversations'],
  first: { listings: 12, reservations: 180, conversations: 3 },
  // Activity from the day of the newest one read: the last one, the changed one and the new one.
  second: { listings: 12, reservations: 3, conversations: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v1/reservations' && r.query.get('offset') === '100'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.reservations'), 181);
    const [r] = await warehouse('SELECT status, listing_map_id::INT AS l, total_price AS t FROM raw.reservations WHERE id = 900001');
    assert.deepEqual({ ...r }, { status: 'cancelled', l: 40002, t: 210 });
    const [l] = await warehouse('SELECT city, person_capacity::INT AS c, is_archived AS a FROM raw.listings WHERE id = 40001');
    assert.deepEqual({ ...l }, { city: 'Ohrid', c: 4, a: false });
  },
});
