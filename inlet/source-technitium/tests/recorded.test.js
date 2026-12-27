'use strict';
// End to end against recorded Technitium DNS answers
// (tests/recorded/technitiumApi.js, sample data written by hand in the shape
// of Technitium's API documentation, not captured from a real server): check,
// discover, a first sync of every stream into a DuckDB warehouse (with one
// rate limit answer on the way), then a new record and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createTechnitiumApi, ORIGIN } = require('./recorded/technitiumApi');
const connector = require('../main');

const api = createTechnitiumApi();

runRecordedApiSuite({
  name: 'Technitium DNS',
  type: 'source-technitium',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, token: ` ${api.key} ` },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Technitium DNS refused the API token/,
  streams: ['zones', 'zone_records', 'dhcp_leases', 'apps', 'dashboard_totals'],
  first: { zones: 101, zone_records: 3, dhcp_leases: 1, apps: 1, dashboard_totals: 1 },
  // Every stream is read whole each time.
  second: { zones: 101, zone_records: 4, dhcp_leases: 1, apps: 1, dashboard_totals: 1 },
  after: async ({ warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/zones/list' && r.query.get('pageNumber') === '2'));
    assert.ok(!requests.some((r) => r.query.get('zone') === '0.in-addr.arpa'));
    const [z] = await warehouse("SELECT dnssec_status, soa_serial::INTEGER AS s FROM raw.zones WHERE name = 'zone1.example'");
    assert.deepEqual(z, { dnssec_status: 'SignedWithNSEC', s: 101 });
    const recs = await warehouse("SELECT disabled, r_data->>'$.ipAddress' AS ip FROM raw.zone_records WHERE name = 'www.zone1.example' ORDER BY ip");
    assert.deepEqual(recs, [{ disabled: false, ip: '192.0.2.1' }, { disabled: true, ip: '192.0.2.2' }]);
    const [d] = await warehouse('SELECT period, total_queries::INTEGER AS q FROM raw.dashboard_totals');
    assert.deepEqual(d, { period: 'LastDay', q: 2000 });
  },
});
