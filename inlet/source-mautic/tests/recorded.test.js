'use strict';
// End to end against recorded Mautic answers (tests/recorded/mauticApi.js,
// sample data written by hand in the shape of Mautic's API reference, not
// captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new contact and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createMauticApi, ORIGIN } = require('./recorded/mauticApi');
const connector = require('../main');

const api = createMauticApi();

runRecordedApiSuite({
  name: 'Mautic',
  type: 'source-mautic',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://mautic.example.com/ ', username: ` ${api.user} `, password: api.pass },
  badConfig: { url: 'https://mautic.example.com', username: api.user, password: 'wrong' },
  badMessage: /Mautic refused the user name or password \(API authorization denied\.\)/,
  streams: ['contacts', 'segments', 'campaigns', 'emails'],
  first: { contacts: 230, segments: 1, campaigns: 0, emails: 1 },
  // Every stream is read whole again, with the new contact.
  second: { contacts: 231, segments: 1, campaigns: 0, emails: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/contacts' && r.query.get('start') === '200'));
    assert.equal(await n('SELECT count(*) AS n FROM raw.contacts'), 231);
    const [c] = await warehouse("SELECT email AS e, stage AS s, json_extract_string(tags, '$[0].tag') AS t, json_extract_string(fields, '$.country') AS k, date_modified IS NULL AS m FROM raw.contacts WHERE id = 1");
    assert.deepEqual({ ...c }, { e: 'person0@example.com', s: 'Lead', t: 'webinar', k: 'North Macedonia', m: true });
  },
});
