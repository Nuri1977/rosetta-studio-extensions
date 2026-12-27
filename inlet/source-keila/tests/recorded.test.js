'use strict';
// End to end against recorded Keila answers (tests/recorded/keilaApi.js,
// sample data written by hand in the shape of Keila's API documentation, not
// captured from a real project): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then new
// contacts and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKeilaApi, ORIGIN } = require('./recorded/keilaApi');
const connector = require('../main');

const api = createKeilaApi();

runRecordedApiSuite({
  name: 'Keila',
  type: 'source-keila',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://app.keila.io/api/v1/ ', api_key: ` ${api.key} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Keila refused the API key \(Forbidden\)/,
  streams: ['contacts', 'campaigns', 'segments', 'forms', 'senders'],
  first: { contacts: 250, campaigns: 1, segments: 1, forms: 1, senders: 1 },
  // Every stream is read whole again, with the two new contacts.
  second: { contacts: 252, campaigns: 1, segments: 1, forms: 1, senders: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v1/contacts' && r.query.get('paginate[page]') === '2'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 252);
    assert.equal(await n("SELECT count(*) AS n FROM raw.contacts WHERE id = 'c_1' AND status = 'unsubscribed'"), 1);
    const [c] = await warehouse('SELECT type AS t, segment_id AS s FROM raw.campaigns');
    assert.deepEqual({ ...c }, { t: 'markdown', s: 'sgm_1' });
  },
});
