'use strict';
// Recorded RabbitMQ management HTTP API for the tests, written by hand in the
// shape of the management plugin's HTTP API reference; NOT captured from a
// real broker. Every queue, connection and user in it is made up.
//
// Basic sign-in on /api/…. Queues, exchanges and connections page with page
// and page_size and answer { items, page, page_count, total_count, … };
// without them they answer a plain array. The default virtual host / is
// written %2F in a path.

const ORIGIN = 'https://rabbit.example.com';
const USER = 'inlet';
const PASSWORD = 'recorded-password';

const createRabbitMqApi = () => {
  let calls = 0;
  const q = (k, vhost = '/') => ({ vhost, name: `orders.${k}`, type: k % 5 ? 'classic' : 'quorum', durable: true, auto_delete: false, exclusive: false, state: 'running', node: 'rabbit@r1', policy: k % 2 ? 'ha' : null, messages: k, messages_ready: k, messages_unacknowledged: 0, consumers: k % 3, memory: 55000 + k, arguments: k % 5 ? {} : { 'x-queue-type': 'quorum' }, message_stats: { publish: k * 10, deliver_get: k * 9 } });
  const queues = [...Array.from({ length: 150 }, (_, i) => q(i + 1)), q(1, 'staging')];
  const exchanges = [{ vhost: '/', name: '', type: 'direct', durable: true, auto_delete: false, internal: false, arguments: {} }, { vhost: '/', name: 'amq.topic', type: 'topic', durable: true, auto_delete: false, internal: false, arguments: {} }, { vhost: '/', name: 'orders', type: 'fanout', durable: true, auto_delete: false, internal: false, policy: null, arguments: { 'alternate-exchange': 'orders.dlx' }, message_stats: { publish_in: 1500 } }, { vhost: 'staging', name: 'orders', type: 'fanout', durable: true, auto_delete: false, internal: false, arguments: {} }];
  const connections = [{ name: '10.0.0.20:51234 -> 10.0.0.5:5672', vhost: '/', user: 'app', node: 'rabbit@r1', state: 'running', protocol: 'AMQP 0-9-1', type: 'network', peer_host: '10.0.0.20', peer_port: 51234, channels: 2, ssl: false, recv_oct: 120000, send_oct: 98000, connected_at: 1766800000000, client_properties: { product: 'amqp-client', version: '5.20.0' } }, { name: '10.0.0.21:40000 -> 10.0.0.5:5672', vhost: 'staging', user: 'app', node: 'rabbit@r1', state: 'running', protocol: 'AMQP 0-9-1', type: 'network', peer_host: '10.0.0.21', peer_port: 40000, channels: 1, ssl: true, recv_oct: 100, send_oct: 100, connected_at: 1766800000000, client_properties: {} }];
  const overview = { cluster_name: 'rabbit@r1', node: 'rabbit@r1', rabbitmq_version: '4.0.5', erlang_version: '27.2', management_version: '4.0.5', object_totals: { queues: 151, exchanges: 4, connections: 2, channels: 3, consumers: 100 }, queue_totals: { messages: 11325 }, message_stats: { publish: 113250 } };
  const nodes = [{ name: 'rabbit@r1', type: 'disc', running: true, uptime: 86400000, mem_used: 150000000, mem_limit: 1600000000, mem_alarm: false, disk_free: 40000000000, disk_free_limit: 50000000, disk_free_alarm: false, fd_used: 60, fd_total: 1048576, proc_used: 600, proc_total: 1048576, partitions: [] }];
  const vhosts = [{ name: '/', description: 'Default virtual host', tags: [], default_queue_type: 'classic', tracing: false, messages: 11325, messages_ready: 11325, messages_unacknowledged: 0, cluster_state: { 'rabbit@r1': 'running' } }, { name: 'staging', description: '', tags: ['test'], default_queue_type: 'quorum', tracing: false, messages: 1, cluster_state: { 'rabbit@r1': 'running' } }];
  const users = [{ name: 'inlet', password_hash: 'xxxx', hashing_algorithm: 'rabbit_password_hashing_sha256', tags: ['administrator'], limits: {} }, { name: 'app', password_hash: 'yyyy', hashing_algorithm: 'rabbit_password_hashing_sha256', tags: [], limits: { 'max-connections': 50 } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { error: 'not_authorized', reason: 'Login failed' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: 'unavailable', reason: 'busy' } };
    const list = (rows) => {
      const pageNo = Number(req.query.get('page') || 0);
      if (!pageNo) return { json: rows };
      const size = Number(req.query.get('page_size') || 100);
      return { json: { items: rows.slice((pageNo - 1) * size, pageNo * size), page: pageNo, page_size: size, page_count: Math.ceil(rows.length / size), item_count: Math.min(size, Math.max(0, rows.length - (pageNo - 1) * size)), filtered_count: rows.length, total_count: rows.length } };
    };
    const m = req.path.match(/^\/api\/(queues|exchanges|vhosts)(?:\/([^/]+))?(?:\/(connections))?$/);
    if (m && m[1] !== 'vhosts') return list((m[1] === 'queues' ? queues : exchanges).filter((r) => !m[2] || r.vhost === decodeURIComponent(m[2])));
    if (m && m[3]) return list(connections.filter((r) => r.vhost === decodeURIComponent(m[2])));
    switch (req.path) {
      case '/api/whoami': return { json: { name: 'inlet', tags: ['administrator'] } };
      case '/api/overview': return { json: overview };
      case '/api/nodes': return { json: nodes };
      case '/api/vhosts': return { json: vhosts };
      case '/api/connections': return list(connections);
      case '/api/users': return { json: users };
      default: return { status: 404, json: { error: 'Object Not Found', reason: 'Not Found' } };
    }
  };
  const advance = () => { queues.push(q(151)); queues[0].messages = 999; connections.shift(); overview.rabbitmq_version = '4.0.6'; };
  return { handler, user: USER, password: PASSWORD, advance };
};

module.exports = { createRabbitMqApi, ORIGIN };
