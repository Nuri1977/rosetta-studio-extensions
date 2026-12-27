'use strict';
// End to end against recorded Device42 answers (tests/recorded/device42Api.js,
// sample data written by hand in the shape of Device42's API reference, not
// captured from a real appliance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one busy answer on the way), then a
// retired and a new device and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createDevice42Api, ORIGIN } = require('./recorded/device42Api');
const connector = require('../main');

const api = createDevice42Api();

runRecordedApiSuite({
  name: 'Device42',
  type: 'source-device42',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ' https://d42.example.com/api/1.0/ ', username: ` ${api.user} `, password: api.pass },
  badConfig: { url: 'https://d42.example.com', username: api.user, password: 'wrong' },
  badMessage: /Device42 refused the user name or password/,
  streams: ['devices', 'ip_addresses', 'buildings', 'customers', 'software'],
  first: { devices: 3, ip_addresses: 2, buildings: 1, customers: 1, software: 1 },
  // Every stream is read whole again.
  second: { devices: 4, ip_addresses: 2, buildings: 1, customers: 1, software: 1 },
  after: async ({ warehouse }) => {
    const [d] = await warehouse('SELECT name, in_service, virtual_host_name FROM raw.devices WHERE device_id = 12');
    assert.deepEqual(d, { name: 'app-01', in_service: false, virtual_host_name: 'esx-01' });
    const [i] = await warehouse('SELECT device_id::INTEGER AS device_id, subnet FROM raw.ip_addresses WHERE id = 501');
    assert.deepEqual(i, { device_id: 11, subnet: 'Servers' });
  },
});
