'use strict';
// End to end against recorded Elastic Email answers
// (tests/recorded/elasticEmailApi.js, sample data written by hand in the shape
// of Elastic Email's API v4 reference, not captured from a real account): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one rate
// limit answer on the way), then a new contact and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createElasticEmailApi, ORIGIN } = require('./recorded/elasticEmailApi');
const connector = require('../main');

const api = createElasticEmailApi();

runRecordedApiSuite({
  name: 'Elastic Email',
  type: 'source-elastic-email',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Elastic Email refused the API key \(Access denied\)/,
  streams: ['contacts', 'lists', 'campaigns', 'templates', 'suppressions'],
  first: { contacts: 215, lists: 2, campaigns: 1, templates: 1, suppressions: 1 },
  // Every stream is read whole again, with the new contact.
  second: { contacts: 216, lists: 2, campaigns: 1, templates: 1, suppressions: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v4/contacts' && r.query.get('offset') === '200'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE status = 'Unsubscribed'"), 22);
    const [r] = await warehouse('SELECT name AS n, status AS s FROM raw.campaigns');
    assert.deepEqual({ ...r }, { n: 'January news', s: 'Completed' });
  },
});
