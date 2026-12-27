'use strict';
// Recorded OpenSearch REST API for the tests, written by hand in the shape of
// OpenSearch's API reference (CAT APIs with format=json, cluster health, data
// streams, ISM policies); NOT captured from a real cluster. Every index,
// node and policy in it is made up.
//
// Basic sign-in. The CAT APIs answer arrays whose values are all strings,
// with dotted keys such as docs.count; ISM policies page with from and size.

const ORIGIN = 'https://os.example.com';
const USER = 'inlet';
const PASSWORD = 'recorded-password';

const createOpenSearchApi = () => {
  let calls = 0;
  const idx = (k) => ({ health: k % 7 ? 'green' : 'yellow', status: 'open', index: `app-${String(k).padStart(3, '0')}`, uuid: `os${String(k).padStart(5, '0')}`, pri: '2', rep: '1', 'docs.count': String(k * 10), 'docs.deleted': String(k % 3), 'store.size': String(k * 4096), 'pri.store.size': String(k * 2048), 'creation.date': String(1766000000000 + k * 60000) });
  const indices = Array.from({ length: 40 }, (_, i) => idx(i + 1));
  const nodes = [{ id: 'oNode1', name: 'os-1', ip: '10.1.0.5', version: '2.18.0', 'node.role': 'dimr', cluster_manager: '*', 'heap.percent': '55', 'ram.percent': '90', cpu: '12', load_1m: '1.05', 'disk.used_percent': '44.00', uptime: '3d' }, { id: 'oNode2', name: 'os-2', ip: '10.1.0.6', version: '2.18.0', 'node.role': 'di', cluster_manager: '-', 'heap.percent': '50', 'ram.percent': '88', cpu: '9', load_1m: '0.80', 'disk.used_percent': '40.25', uptime: '3d' }, { id: 'oNode3', name: 'os-3', ip: '10.1.0.7', version: '2.18.0', 'node.role': 'di', cluster_manager: '-', 'heap.percent': '47', 'ram.percent': '86', cpu: '8', load_1m: '0.75', 'disk.used_percent': '39.75', uptime: '3d' }];
  const health = { cluster_name: 'search', status: 'green', timed_out: false, number_of_nodes: 3, number_of_data_nodes: 3, active_primary_shards: 80, active_shards: 160, relocating_shards: 0, initializing_shards: 0, unassigned_shards: 0, number_of_pending_tasks: 0, active_shards_percent_as_number: 100.0 };
  const aliases = [{ alias: 'app', index: 'app-040', filter: '-', 'routing.index': '-', 'routing.search': '-', is_write_index: 'true' }];
  const dataStreams = [];
  const policy = (k) => ({ _id: `policy_${k}`, _seq_no: k, _primary_term: 1, policy: { policy_id: `policy_${k}`, description: `Roll over and delete after ${k * 10} days`, last_updated_time: 1766000000000 + k * 1000, schema_version: 21, error_notification: null, default_state: 'hot', states: [{ name: 'hot', actions: [{ rollover: { min_size: '30gb' } }], transitions: [{ state_name: 'delete', conditions: { min_index_age: `${k * 10}d` } }] }, { name: 'delete', actions: [{ delete: {} }], transitions: [] }], ism_template: [{ index_patterns: [`app-${k}*`], priority: k }] } });
  const policies = Array.from({ length: 105 }, (_, i) => policy(i + 1));
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { error: { reason: 'Authentication finally failed' }, status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: { reason: 'cluster_manager_not_discovered_exception' }, status: 503 } };
    switch (req.path) {
      case '/': return { json: { name: 'os-1', cluster_name: 'search', version: { distribution: 'opensearch', number: '2.18.0' }, tagline: 'The OpenSearch Project: https://opensearch.org/' } };
      case '/_cat/indices': return req.query.get('format') === 'json' ? { json: indices } : { status: 400, json: { error: { reason: 'text' } } };
      case '/_cat/nodes': return { json: nodes };
      case '/_cluster/health': return { json: health };
      case '/_cat/aliases': return { json: aliases };
      case '/_data_stream': return { json: { data_streams: dataStreams } };
      case '/_plugins/_ism/policies': {
        const from = Number(req.query.get('from') || 0);
        const size = Number(req.query.get('size') || 20);
        return { json: { policies: policies.slice(from, from + size), total_policies: policies.length } };
      }
      default: return { status: 404, json: { error: { reason: `no handler found for uri [${req.path}]` }, status: 404 } };
    }
  };
  const advance = () => { indices.pop(); dataStreams.push({ name: 'logs-nginx', timestamp_field: { name: '@timestamp' }, indices: [{ index_name: '.ds-logs-nginx-000001', index_uuid: 'x1' }], generation: 1, status: 'GREEN', template: 'logs', ilm_policy: null, hidden: false, system: false }); policies[0].policy.default_state = 'warm'; };
  return { handler, user: USER, password: PASSWORD, advance };
};

module.exports = { createOpenSearchApi, ORIGIN };
