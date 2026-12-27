'use strict';
// End to end against recorded Proxmox VE answers (tests/recorded/proxmoxApi.js,
// sample data written by hand in the shape of the Proxmox VE API viewer, not
// captured from a real cluster): check, discover, a first sync of every stream
// into a DuckDB warehouse (with one rate limit answer on the way), then a
// stopped and a new container, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createProxmoxApi, ORIGIN } = require('./recorded/proxmoxApi');
const connector = require('../main');

const api = createProxmoxApi();

runRecordedApiSuite({
  name: 'Proxmox VE',
  type: 'source-proxmox-ve',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { base_url: ` ${ORIGIN}/api2/json/ `, token_id: ` ${api.id}`, token_secret: ` ${api.secret} ` },
  badConfig: { base_url: ORIGIN, token_id: api.id, token_secret: 'wrong' },
  badMessage: /Proxmox VE refused the API token \(authentication failure\)/,
  streams: ['nodes', 'guests', 'storage', 'tasks', 'pools', 'users'],
  first: { nodes: 2, guests: 3, storage: 2, tasks: 2, pools: 1, users: 2 },
  // No changed-since filter, so every stream is read whole again.
  second: { nodes: 2, guests: 4, storage: 2, tasks: 3, pools: 1, users: 2 },
  after: async ({ n, warehouse }) => {
    const [g] = await warehouse("SELECT vmid::INTEGER AS v, node, tags, pool, template FROM raw.guests WHERE id = 'qemu/100'");
    assert.deepEqual({ ...g }, { v: 100, node: 'pve1', tags: 'prod;web', pool: 'prod', template: false });
    assert.equal(await n('SELECT count(*) AS n FROM raw.guests WHERE template'), 1);
    assert.equal(await n("SELECT count(*) AS n FROM raw.guests WHERE type = 'lxc' AND status = 'running'"), 1);
    const [t] = await warehouse("SELECT type, strftime(starttime::TIMESTAMPTZ AT TIME ZONE 'UTC', '%Y') AS y FROM raw.tasks WHERE id = '200'");
    assert.equal(t.type, 'vzdump');
    assert.equal(await n("SELECT count(*) AS n FROM raw.users WHERE realm_type = 'pve' AND enable"), 1);
  },
});
