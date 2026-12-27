'use strict';
// End to end against recorded Kolide answers (tests/recorded/kolideApi.js,
// sample data written by hand in the shape of the Kolide (1Password Device
// Trust) API reference, not captured from a real account): check, discover, a
// first sync of every stream into a DuckDB warehouse (with one busy answer on
// the way), then a resolved issue and a new audit entry and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createKolideApi, ORIGIN } = require('./recorded/kolideApi');
const connector = require('../main');

const api = createKolideApi();

runRecordedApiSuite({
  name: 'Kolide',
  type: 'source-kolide',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { api_key: ` ${api.key} `, start_date: '2026-12-01' },
  badConfig: { api_key: 'wrong' },
  badMessage: /Kolide refused the API key/,
  streams: ['devices', 'people', 'issues', 'checks', 'audit_logs'],
  first: { devices: 2, people: 2, issues: 1, checks: 1, audit_logs: 3 },
  // Audit entries after the newest one seen.
  second: { devices: 2, people: 2, issues: 1, checks: 1, audit_logs: 1 },
  after: async ({ warehouse }) => {
    const [i] = await warehouse("SELECT device_id, check_id, resolved_at IS NOT NULL AS resolved FROM raw.issues WHERE id = '7001'");
    assert.deepEqual(i, { device_id: '302', check_id: '55', resolved: true });
    const [d] = await warehouse("SELECT owner_email, auth_state FROM raw.devices WHERE id = '301'");
    assert.deepEqual(d, { owner_email: 'ana@example.com', auth_state: 'Good' });
    const [n] = await warehouse('SELECT count(*)::INTEGER AS n FROM raw.audit_logs');
    assert.deepEqual(n, { n: 4 });
  },
});
