'use strict';
// End to end against recorded Planning Center answers (tests/recorded/pcoApi.js,
// sample data written by hand in the shape of Planning Center's JSON:API, not
// captured from a real organization): check, discover, a first sync of every
// stream into a DuckDB warehouse (three pages of people through links.next,
// with one 429 answer on the way), then a person made inactive, a new person
// and a new plan, and a second sync that reads people from the last change.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPcoApi, ORIGIN } = require('./recorded/pcoApi');
const connector = require('../main');

const api = createPcoApi();

runRecordedApiSuite({
  name: 'Planning Center',
  type: 'source-planning-center',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { application_id: ` ${api.id} `, secret: api.secret, start_date: '2026-11-01' },
  badConfig: { application_id: api.id, secret: 'wrong' },
  badMessage: /Planning Center refused the token \(Unauthorized Request\)/,
  streams: ['people', 'households', 'lists', 'service_types', 'plans', 'events'],
  first: { people: 250, households: 2, lists: 1, service_types: 2, plans: 121, events: 1 },
  // People from the last updated time saved (that one again, and two changed).
  second: { people: 3, households: 2, lists: 1, service_types: 2, plans: 122, events: 1 },
  after: async ({ warehouse, n }) => {
    const [p] = await warehouse("SELECT status, membership, inactivated_at IS NOT NULL AS gone FROM raw.people WHERE id = '1005'");
    assert.deepEqual(p, { status: 'inactive', membership: 'Member', gone: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.people'), 251);
    assert.equal(await n("SELECT count(*) AS n FROM raw.plans WHERE service_type_id = '12'"), 2);
    const [h] = await warehouse("SELECT member_count::INTEGER AS m, primary_contact_name FROM raw.households WHERE id = '502'");
    assert.deepEqual(h, { m: 4, primary_contact_name: 'First2 Last2' });
    assert.match(api.since[0], /^2026-11-01T00:00:00(\.000)?Z$/);
  },
});
