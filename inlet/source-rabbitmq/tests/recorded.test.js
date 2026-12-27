'use strict';
// End to end against recorded RabbitMQ answers (tests/recorded/rabbitmqApi.js,
// sample data written by hand in the shape of the management plugin's HTTP API
// reference, not captured from a real broker): check, discover, a first sync
// of every stream for the default virtual host into a DuckDB warehouse (two
// pages of queues, with one 503 answer on the way), then a new queue, a closed
// connection and an upgrade, and a second sync.
// Needs INLET_DUCKDB_NODE_API (see ../../core/tests/support/studio.js).
const assert = require('node:assert/strict');
const { runRecordedApiSuite } = require('../../core/tests/support/recordedApiSource');
const { createRabbitMqApi, ORIGIN } = require('./recorded/rabbitmqApi');
const connector = require('../main');

const api = createRabbitMqApi();

runRecordedApiSuite({
  name: 'RabbitMQ',
  type: 'source-rabbitmq',
  connector,
  api: { origins: { [ORIGIN]: api.handler }, advance: api.advance },
  config: { url: `${ORIGIN}/api/`, username: api.user, password: api.password, vhost: ' / ', include_users: true },
  badConfig: { url: ORIGIN, username: api.user, password: 'wrong' },
  badMessage: /RabbitMQ refused the sign-in \(Login failed\)/,
  streams: ['overview', 'nodes', 'vhosts', 'queues', 'exchanges', 'connections', 'users'],
  first: { overview: 1, nodes: 1, vhosts: 2, queues: 150, exchanges: 3, connections: 1, users: 2 },
  second: { overview: 1, nodes: 1, vhosts: 2, queues: 151, exchanges: 3, connections: 0, users: 2 },
  after: async ({ warehouse, n, requests }) => {
    const [o] = await warehouse("SELECT rabbitmq_version, object_totals->>'queues' AS queues FROM raw.overview");
    assert.deepEqual(o, { rabbitmq_version: '4.0.6', queues: '151' });
    assert.equal(await n("SELECT messages AS n FROM raw.queues WHERE vhost = '/' AND name = 'orders.1'"), 999);
    assert.equal(await n("SELECT count(*) AS n FROM raw.queues WHERE type = 'quorum'"), 30);
    assert.equal(await n("SELECT count(*) AS n FROM raw.exchanges WHERE name = ''"), 1);
    assert.equal(await n('SELECT count(*) AS n FROM raw.connections'), 0);
    const [u] = await warehouse("SELECT * FROM raw.users WHERE name = 'app'");
    assert.equal(u.password_hash, undefined);
    assert.ok(requests.some((r) => r.path === '/api/queues/%2F'));
  },
});
