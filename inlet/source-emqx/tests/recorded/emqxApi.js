'use strict';
// Recorded EMQX 5 REST API for the tests, written by hand in the shape of
// EMQX's REST API reference (/api/v5); NOT captured from a real broker. Every
// client and rule in it is made up.
//
// Basic sign-in with an API key and secret key. Lists page with page and
// limit and answer { data, meta: { page, limit, hasnext, count? } }; nodes is
// a plain array.

const ORIGIN = 'https://emqx.example.com:18083';
const KEY = 'ek_recorded';
const SECRET = 'recorded-secret';

const createEmqxApi = () => {
  let calls = 0;
  const client = (k) => ({ clientid: `sensor-${String(k).padStart(4, '0')}`, username: k % 4 ? 'device' : null, node: k % 2 ? 'emqx@10.0.0.1' : 'emqx@10.0.0.2', connected: true, connected_at: '2026-12-26T08:00:00.000+00:00', created_at: '2026-12-26T08:00:00.000+00:00', ip_address: `10.20.0.${k % 250}`, port: 40000 + k, proto_name: 'MQTT', proto_ver: 5, keepalive: 60, clean_start: true, expiry_interval: 0, subscriptions_cnt: 1, inflight_cnt: 0, mqueue_len: 0, mqueue_dropped: 0, recv_msg: k * 3, send_msg: k, listener: 'tcp:default', is_bridge: false });
  const clients = Array.from({ length: 215 }, (_, i) => client(i + 1));
  const subs = () => clients.map((c) => ({ clientid: c.clientid, topic: `sensors/${c.clientid}/cmd`, qos: 1, node: c.node, nl: 0, rap: 0, rh: 0, durable: false }));
  const topics = [{ topic: 'sensors/+/data', node: 'emqx@10.0.0.1' }, { topic: 'sensors/+/data', node: 'emqx@10.0.0.2' }, { topic: '$share/g1/jobs', node: 'emqx@10.0.0.1', session: null }];
  const rules = [{ id: 'rule_temp', name: 'temp_to_kafka', description: 'Forward temperature readings', enable: true, sql: 'SELECT payload.temp AS t FROM "sensors/+/data"', from: ['sensors/+/data'], actions: ['kafka_producer:temps'], created_at: '2026-12-01T09:00:00.000+00:00', updated_at: '2026-12-20T09:00:00.000+00:00', metadata: {} }];
  const alarms = [{ node: 'emqx@10.0.0.2', name: 'high_cpu_usage', message: 'CPU usage 91%', activated: true, activate_at: '2026-12-27T09:00:00.000+00:00', deactivate_at: 'infinity', duration: 3600000, details: { usage: '91%' } }];
  const nodes = [{ node: 'emqx@10.0.0.1', node_status: 'running', role: 'core', version: '5.8.4', edition: 'Opensource', otp_release: '26.2.5-3/14.2.5', uptime: 90000000, connections: 108, live_connections: 108, memory_total: '7.66G', memory_used: '1.20G', load1: 0.52, max_fds: 1048576, sys_path: '/opt/emqx' }, { node: 'emqx@10.0.0.2', node_status: 'running', role: 'core', version: '5.8.4', edition: 'Opensource', otp_release: '26.2.5-3/14.2.5', uptime: 90000000, connections: 107, live_connections: 107, memory_total: '7.66G', memory_used: '1.10G', load1: 0.48, max_fds: 1048576, sys_path: '/opt/emqx' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:${SECRET}`).toString('base64')}`) return { status: 401, json: { code: 'BAD_API_KEY_OR_SECRET', message: 'Check api_key/api_secret' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { code: 'SERVICE_UNAVAILABLE', message: 'busy' } };
    const pageNo = Number(req.query.get('page') || 1);
    const limit = Number(req.query.get('limit') || 100);
    const list = (rows, count = true) => ({ json: { data: rows.slice((pageNo - 1) * limit, pageNo * limit), meta: { page: pageNo, limit, hasnext: pageNo * limit < rows.length, ...(count ? { count: rows.length } : {}) } } });
    switch (req.path) {
      case '/api/v5/nodes': return { json: nodes };
      case '/api/v5/clients': return list(clients, false);
      case '/api/v5/subscriptions': return list(subs(), false);
      case '/api/v5/topics': return list(topics);
      case '/api/v5/rules': return list(rules);
      case '/api/v5/alarms': return req.query.get('activated') === 'true' ? list(alarms) : list([]);
      default: return { status: 404, json: { code: 'NOT_FOUND', message: 'Request Path Not Found' } };
    }
  };
  const advance = () => { clients.splice(0, 5); clients.push(client(216)); rules[0].enable = false; alarms.length = 0; };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createEmqxApi, ORIGIN };
