'use strict';
// End to end against recorded Ory Network answers (tests/recorded/oryApi.js,
// sample data written by hand in the shape of Ory's API reference, not
// captured from a real project): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a new
// identity and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOryApi, ORIGIN } = require('./recorded/oryApi');
const connector = require('../main');

const api = createOryApi();

runRecordedApiSuite({
  name: 'Ory Network',
  type: 'source-ory-network',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { project_url: ` ${ORIGIN}/ `, api_key: ` ${api.key} ` },
  badConfig: { project_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Ory refused the API key \(The provided API key is invalid or has expired\.\)/,
  streams: ['identities', 'sessions', 'oauth2_clients'],
  first: { identities: 260, sessions: 2, oauth2_clients: 1 },
  // No incremental reads: every stream is read whole again, with the new identity.
  second: { identities: 261, sessions: 2, oauth2_clients: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/admin/identities' && r.query.get('page_token') === '250'));
    assert.equal(await n("SELECT count(*) AS n FROM raw.identities WHERE state = 'inactive'"), 1);
    const [i] = await warehouse("SELECT json_extract_string(traits, '$.email') AS e, json_extract(verifiable_addresses, '$[0].verified')::BOOLEAN AS v FROM raw.identities WHERE id LIKE '%000000000003'");
    assert.deepEqual({ ...i }, { e: 'user3@example.com', v: true });
    const [s] = await warehouse("SELECT authenticator_assurance_level AS a, identity_id LIKE '%000000000001' AS m FROM raw.sessions WHERE active");
    assert.deepEqual({ ...s }, { a: 'aal2', m: true });
    const [c] = await warehouse('SELECT client_name AS n, json_extract_string(grant_types, \'$[1]\') AS g FROM raw.oauth2_clients');
    assert.deepEqual({ ...c }, { n: 'Reporting app', g: 'refresh_token' });
  },
});
