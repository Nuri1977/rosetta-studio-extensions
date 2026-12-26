'use strict';
// End to end against recorded Hunter answers (tests/recorded/hunterApi.js,
// sample data written by hand in the shape of Hunter's API documentation, not
// captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new campaign recipient and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createHunterApi, ORIGIN } = require('./recorded/hunterApi');
const connector = require('../main');

const api = createHunterApi();

runRecordedApiSuite({
  name: 'Hunter',
  type: 'source-hunter',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.token} ` },
  badConfig: { api_key: 'wrong' },
  badMessage: /Hunter refused the API key \(No user found for the API key supplied\)/,
  streams: ['leads', 'leads_lists', 'campaigns', 'campaign_recipients'],
  first: { leads: 150, leads_lists: 2, campaigns: 2, campaign_recipients: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { leads: 150, leads_lists: 2, campaigns: 2, campaign_recipients: 3 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v2/leads' && r.query.get('offset') === '100'));
    const [l] = await warehouse("SELECT verification_status AS v, leads_list_id AS l, sending_status AS s FROM raw.leads WHERE id = 15");
    assert.deepEqual({ ...l, l: Number(l.l) }, { v: 'accept_all', l: 1, s: 'clicked' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.leads WHERE leads_list_id IS NULL'), 10);
    assert.equal(await n('SELECT count(*) AS n FROM raw.leads WHERE created_at IS NOT NULL'), 150);
  },
});
