'use strict';
// End to end against recorded PowerDNS answers (tests/recorded/powerdnsApi.js,
// sample data written by hand in the shape of PowerDNS's API documentation,
// not captured from a real server): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way), then
// a new record set and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPowerdnsApi, ORIGIN } = require('./recorded/powerdnsApi');
const connector = require('../main');

const api = createPowerdnsApi();

runRecordedApiSuite({
  name: 'PowerDNS',
  type: 'source-powerdns',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/v1/`, api_key: ` ${api.key} ` },
  badConfig: { url: ORIGIN, api_key: 'wrong' },
  badMessage: /PowerDNS refused the API key/,
  streams: ['servers', 'zones', 'record_sets', 'cryptokeys', 'statistics'],
  first: { servers: 1, zones: 2, record_sets: 3, cryptokeys: 1, statistics: 2 },
  // Every stream is read whole each time.
  second: { servers: 1, zones: 2, record_sets: 4, cryptokeys: 1, statistics: 2 },
  after: async ({ warehouse }) => {
    const [r] = await warehouse("SELECT ttl::INTEGER AS ttl, records->>'$[1].content' AS c FROM raw.record_sets WHERE zone_id = 'example.org.' AND name = 'www.example.org.' AND type = 'A'");
    assert.deepEqual(r, { ttl: 300, c: '192.0.2.11' });
    const [s] = await warehouse("SELECT value, values->>'$[0].name' AS q FROM raw.statistics WHERE name = 'response-by-qtype'");
    assert.deepEqual(s, { value: null, q: 'A' });
    const [k] = await warehouse("SELECT zone_id, keytype, active FROM raw.cryptokeys");
    assert.deepEqual(k, { zone_id: 'example.org.', keytype: 'csk', active: true });
  },
});
