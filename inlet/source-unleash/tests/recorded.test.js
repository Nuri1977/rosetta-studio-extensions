'use strict';
// End to end against recorded Unleash answers (tests/recorded/unleashApi.js,
// sample data written by hand in the shape of Unleash's API reference, not
// captured from a real instance): check, discover, a first sync of every
// stream into a DuckDB warehouse (with one rate limit answer on the way),
// then a new flag and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createUnleashApi, ORIGIN } = require('./recorded/unleashApi');
const connector = require('../main');

const api = createUnleashApi();

runRecordedApiSuite({
  name: 'Unleash',
  type: 'source-unleash',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: ` ${ORIGIN}/ `, token: ' *:*.recorded_admin_token ' },
  badConfig: { url: ORIGIN, token: 'wrong' },
  badMessage: /Unleash refused the API token \(You must log in to use Unleash/,
  streams: ['projects', 'features', 'environments', 'segments', 'context_fields'],
  first: { projects: 2, features: 30, environments: 2, segments: 1, context_fields: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { projects: 2, features: 31, environments: 2, segments: 1, context_fields: 2 },
  after: async ({ n, warehouse }) => {
    assert.equal(await n("SELECT count(*) AS n FROM raw.features WHERE project = 'checkout'"), 6);
    const [f] = await warehouse("SELECT type AS t, json_extract(environments, '$[1].enabled')::BOOLEAN AS p, last_seen_at IS NULL AS u FROM raw.features WHERE name = 'default.flag-3'");
    assert.deepEqual(f, { t: 'experiment', p: false, u: true });
    assert.equal(await n('SELECT count(*) AS n FROM raw.context_fields WHERE stickiness'), 1);
  },
});
