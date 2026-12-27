'use strict';
// End to end against recorded Kommo answers (tests/recorded/kommoApi.js,
// sample data written by hand in the shape of Kommo's API v4 documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a lost and a new lead and a deleted task, and a second sync that asks only
// for changes (and gets 204 for the empty task list).
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKommoApi, ORIGIN } = require('./recorded/kommoApi');
const connector = require('../main');

const api = createKommoApi();

runRecordedApiSuite({
  name: 'Kommo',
  type: 'source-kommo',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { subdomain: ' https://MyCompany.kommo.com/ ', token: ` ${api.token} ` },
  badConfig: { subdomain: 'mycompany', token: 'wrong' },
  badMessage: /Kommo refused the token \(Invalid access token\)/,
  streams: ['leads', 'contacts', 'companies', 'tasks', 'pipelines', 'users'],
  first: { leads: 260, contacts: 2, companies: 1, tasks: 1, pipelines: 1, users: 1 },
  // Changed since the saved cursor (the filter includes it, so the last
  // record of each list comes again); pipelines and users whole again.
  second: { leads: 3, contacts: 2, companies: 1, tasks: 0, pipelines: 1, users: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/v4/leads' && r.query.get('page') === '2' && r.query.get('limit') === '250'));
    assert.ok(requests.some((r) => r.path === '/api/v4/leads' && Number(r.query.get('filter[updated_at][from]')) > 1700000000));
    const [l] = await warehouse("SELECT status_id::INTEGER AS s, tags->>'$[0].name' AS t, custom_fields_values->>'$[0].values[0].value' AS src FROM raw.leads WHERE id = 1");
    assert.deepEqual(l, { s: 143, t: 'hot', src: 'Web' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.leads'), 261);
    assert.equal(await n('SELECT count(*) AS n FROM raw.leads WHERE closed_at IS NOT NULL'), 26);
  },
});
