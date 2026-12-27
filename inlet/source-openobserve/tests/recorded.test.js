'use strict';
// End to end against recorded OpenObserve answers (tests/recorded/openobserveApi.js,
// sample data written by hand in the shape of OpenObserve's API reference, not
// captured from a real instance): check, discover, a first sync of every
// stream of the prod organization into a DuckDB warehouse (with one 503 answer
// on the way), then more documents, a new stream, an alert switched off and a
// user removed, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOpenObserveApi, ORIGIN } = require('./recorded/openobserveApi');
const connector = require('../main');

const api = createOpenObserveApi();

runRecordedApiSuite({
  name: 'OpenObserve',
  type: 'source-openobserve',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, email: ` ${api.email} `, password: api.password, organization: ' prod ' },
  badConfig: { url: ORIGIN, email: api.email, password: 'wrong', organization: 'prod' },
  badMessage: /OpenObserve refused the sign-in \(Unauthorized Access\)/,
  streams: ['organizations', 'streams', 'users', 'alerts', 'functions'],
  first: { organizations: 2, streams: 4, users: 2, alerts: 1, functions: 1 },
  second: { organizations: 2, streams: 5, users: 1, alerts: 1, functions: 1 },
  after: async ({ warehouse, n }) => {
    const [s] = await warehouse("SELECT doc_num, doc_time_min, doc_time_max, storage_size_mb FROM raw.streams WHERE stream_type = 'logs' AND name = 'default'");
    assert.equal(Number(s.doc_num), 125000);
    assert.equal(new Date(s.doc_time_min).toISOString(), '2026-11-01T00:00:00.000Z');
    assert.equal(new Date(s.doc_time_max).toISOString(), '2026-12-28T10:00:00.000Z');
    assert.equal(s.storage_size_mb, 120);
    const [a] = await warehouse("SELECT enabled, last_triggered_at, trigger_condition->>'threshold' AS threshold FROM raw.alerts");
    assert.equal(a.enabled, false);
    assert.equal(new Date(a.last_triggered_at).toISOString(), '2026-12-26T09:00:00.000Z');
    assert.equal(a.threshold, '100');
    assert.equal(await n("SELECT count(*) AS n FROM raw.streams WHERE name = 'default'"), 2);
  },
});
