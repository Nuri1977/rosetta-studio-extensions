'use strict';
// End to end against recorded Dotdigital answers (tests/recorded/dotdigitalApi.js,
// sample data written by hand in the shape of Dotdigital's API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new contact, an unsubscribe and a sent campaign, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDotdigitalApi, ORIGIN } = require('./recorded/dotdigitalApi');
const connector = require('../main');

const api = createDotdigitalApi();

runRecordedApiSuite({
  name: 'Dotdigital',
  type: 'source-dotdigital',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { region: 'r2', username: ` ${api.user} `, password: api.key },
  badConfig: { region: 'r2', username: api.user, password: 'wrong' },
  badMessage: /Dotdigital refused the API user \(Authorization has been denied for this request\.\)/,
  streams: ['contacts', 'address_books', 'campaigns', 'data_fields'],
  first: { contacts: 2350, address_books: 12, campaigns: 45, data_fields: 6 },
  second: { contacts: 2351, address_books: 12, campaigns: 45, data_fields: 6 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/contacts' && r.query.get('skip') === '2000' && r.query.get('select') === '1000' && r.query.get('withFullData') === 'true'), 'pages with select and skip');
    const [c] = await warehouse('SELECT status, opt_in_type FROM raw.contacts WHERE id = 50001');
    assert.deepEqual({ ...c }, { status: 'Unsubscribed', opt_in_type: 'Single' });
    const [m] = await warehouse('SELECT status, from_address FROM raw.campaigns WHERE id = 9045');
    assert.deepEqual({ ...m }, { status: 'Sent', from_address: 'news@mail.example' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 2351);
  },
});
