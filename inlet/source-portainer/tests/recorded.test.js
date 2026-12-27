'use strict';
// End to end against recorded Portainer answers (tests/recorded/portainerApi.js,
// sample data written by hand in the shape of the Portainer API reference, not
// captured from a real server): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// started and a new container and a new user, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createPortainerApi, ORIGIN } = require('./recorded/portainerApi');
const connector = require('../main');

const api = createPortainerApi();

runRecordedApiSuite({
  name: 'Portainer',
  type: 'source-portainer',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api/ `, api_key: ` ${api.key} ` },
  badConfig: { base_url: ORIGIN, api_key: 'wrong' },
  badMessage: /Portainer refused the access token \(A valid authorisation token is missing\)/,
  streams: ['environments', 'containers', 'stacks', 'environment_groups', 'users', 'teams'],
  first: { environments: 101, containers: 4, stacks: 1, environment_groups: 1, users: 2, teams: 1 },
  // No changed-since filter, so every stream is read whole again.
  second: { environments: 101, containers: 5, stacks: 1, environment_groups: 1, users: 3, teams: 1 },
  after: async ({ n, warehouse, requests }) => {
    assert.ok(requests.some((r) => r.path === '/api/endpoints' && r.query.get('start') === '100' && r.query.get('limit') === '100'));
    // Only Docker environments that are up are asked for containers.
    const asked = new Set(requests.filter((r) => r.path.endsWith('/containers/json')).map((r) => r.path.split('/')[3]));
    assert.deepEqual([...asked].sort(), ['1', '2']);
    const [e] = await warehouse('SELECT docker_version AS v, running_containers::INTEGER AS r, stopped_containers::INTEGER AS s FROM raw.environments WHERE id = 1');
    assert.deepEqual({ ...e }, { v: '27.3.1', r: 2, s: 1 });
    assert.equal(await n("SELECT count(*) AS n FROM raw.containers WHERE environment_id = 1 AND state = 'running'"), 3);
    const [s] = await warehouse('SELECT git_url AS g, environment_id::INTEGER AS e FROM raw.stacks');
    assert.deepEqual({ ...s }, { g: 'https://git.example.com/ops/web.git', e: 1 });
    const cols = (await warehouse("SELECT column_name AS c FROM information_schema.columns WHERE table_name = 'stacks'")).map((x) => x.c);
    assert.ok(!cols.includes('env'));
  },
});
