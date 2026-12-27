'use strict';
// End to end against recorded Octopus Deploy answers (tests/recorded/octopusApi.js,
// sample data written by hand in the shape of Octopus's REST API
// documentation, not captured from a real server): check, discover, a first
// sync of every stream into a DuckDB warehouse (with one rate limit answer on
// the way), then an unhealthy target and a new deployment, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createOctopusApi, ORIGIN } = require('./recorded/octopusApi');
const connector = require('../main');

const api = createOctopusApi();

runRecordedApiSuite({
  name: 'Octopus Deploy',
  type: 'source-octopus-deploy',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/app#/Spaces-1 `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'API-WRONG' },
  badMessage: /Octopus refused the API key \(You must be logged in/,
  streams: ['spaces', 'projects', 'environments', 'deployment_targets', 'releases', 'deployments'],
  first: { spaces: 2, projects: 2, environments: 2, deployment_targets: 1, releases: 30, deployments: 150 },
  // No changed-since filter, so every stream is read whole again.
  second: { spaces: 2, projects: 2, environments: 2, deployment_targets: 1, releases: 30, deployments: 151 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/Spaces-1/deployments' && r.query.get('skip') === '100' && r.query.get('take') === '100'));
    const [m] = await warehouse("SELECT health_status AS h, communication_style AS c, roles->>'$[0]' AS r FROM raw.deployment_targets WHERE id = 'Machines-1'");
    assert.deepEqual(m, { h: 'Unhealthy', c: 'TentaclePassive', r: 'web' });
    assert.equal(await n('SELECT count(*) AS n FROM raw.deployments WHERE failure_encountered'), 6);
    assert.equal(await n("SELECT count(*) AS n FROM raw.projects WHERE space_id = 'Spaces-2' AND is_disabled"), 1);
  },
});
