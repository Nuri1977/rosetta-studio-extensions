'use strict';
// End to end against recorded Gandi answers (tests/recorded/gandiApi.js,
// sample data written by hand in the shape of Gandi's v5 API documentation,
// not captured from a real account): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a changed and a new domain and a new record, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createGandiApi, ORIGIN } = require('./recorded/gandiApi');
const connector = require('../main');

const api = createGandiApi();

runRecordedApiSuite({
  name: 'Gandi',
  type: 'source-gandi',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { token: ` ${api.token} ` },
  badConfig: { token: 'wrong' },
  badMessage: /Gandi refused the token \(The server could not verify/,
  streams: ['domains', 'organizations', 'livedns_domains', 'dns_records'],
  first: { domains: 110, organizations: 2, livedns_domains: 2, dns_records: 4 },
  // No changed-since filter, so every stream is read whole again.
  second: { domains: 111, organizations: 2, livedns_domains: 2, dns_records: 5 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/v5/domain/domains' && r.query.get('page') === '2' && r.query.get('per_page') === '100'));
    assert.ok(requests.every((r) => !r.query.has('sharing_id')));
    const [d] = await warehouse("SELECT fqdn, nameserver AS ns, autorenew AS a FROM raw.domains WHERE id = 'd-1'");
    assert.deepEqual(d, { fqdn: 'example1.org', ns: 'livedns', a: true });
    assert.equal(await n("SELECT json_array_length(rrset_values) AS n FROM raw.dns_records WHERE fqdn = 'example1.org' AND rrset_type = 'MX'"), 2);
    assert.equal(await n('SELECT count(*) AS n FROM raw.domains WHERE autorenew'), 56);
  },
});
