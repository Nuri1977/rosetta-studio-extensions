'use strict';
// End to end against recorded Patreon answers (tests/recorded/patreonApi.js,
// sample data written by hand in the shape of Patreon's API v2, not captured
// from a real creator): check, discover, a first sync of every stream into a
// DuckDB warehouse (three pages of members through links.next, with one 503
// answer on the way), then a declined member, a new member and a tier with one
// more patron, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPatreonApi, ORIGIN } = require('./recorded/patreonApi');
const connector = require('../main');

const api = createPatreonApi();

runRecordedApiSuite({
  name: 'Patreon',
  type: 'source-patreon',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { access_token: ` ${api.token} ` },
  badConfig: { access_token: 'wrong' },
  badMessage: /Patreon refused the access token \(The server could not verify/,
  streams: ['campaigns', 'members', 'tiers', 'posts'],
  first: { campaigns: 1, members: 1100, tiers: 3, posts: 30 },
  second: { campaigns: 1, members: 1101, tiers: 3, posts: 30 },
  after: async ({ warehouse, n }) => {
    const [m] = await warehouse("SELECT patron_status, last_charge_status, currently_entitled_amount_cents::INTEGER AS cents, tier_ids, campaign_id FROM raw.members WHERE id = 'm-0007'");
    assert.deepEqual({ ...m, tier_ids: JSON.parse(m.tier_ids) }, { patron_status: 'declined_patron', last_charge_status: 'Declined', cents: 0, tier_ids: [], campaign_id: '4100' });
    assert.equal(await n("SELECT count(*) AS n FROM raw.members WHERE email LIKE '%@example.com'"), 1101);
    const [t] = await warehouse("SELECT title, amount_cents::INTEGER AS amount, patron_count::INTEGER AS patrons FROM raw.tiers WHERE id = '9003'");
    assert.deepEqual(t, { title: 'Patron', amount: 2500, patrons: 301 });
    assert.equal(await n('SELECT count(*) AS n FROM raw.posts WHERE is_public'), 15);
    assert.ok(api.fieldsAsked.every((f) => f && f.includes(',')));
  },
});
