'use strict';
// Recorded Elasticsearch REST API for the tests, written by hand in the shape
// of Elastic's REST API reference (cat APIs with format=json, cluster health,
// data streams, index templates); NOT captured from a real cluster. Every
// index and node in it is made up.
//
// Authorization: ApiKey <key> or Basic. The cat APIs answer arrays whose
// values are all strings, with dotted keys such as docs.count.

const ORIGIN = 'https://es.example.com';
const KEY = 'ZXNfcmVjb3JkZWQ6a2V5';

const createElasticsearchApi = () => {
  let calls = 0;
  const idx = (k) => ({ health: k % 10 ? 'green' : 'yellow', status: 'open', index: `logs-${String(k).padStart(3, '0')}`, uuid: `u${String(k).padStart(5, '0')}`, pri: '1', rep: '1', 'docs.count': String(k * 1000), 'docs.deleted': '0', 'store.size': String(k * 52000), 'pri.store.size': String(k * 26000), 'creation.date': String(1765000000000 + k * 3600000) });
  const indices = Array.from({ length: 120 }, (_, i) => idx(i + 1));
  const hidden = { ...idx(999), index: '.kibana_1', uuid: 'hidden1' };
  const nodes = [{ id: 'n-aaaa', name: 'es-1', ip: '10.0.0.11', version: '8.17.0', 'node.role': 'cdfhilmrstw', master: '*', 'heap.percent': '41', 'ram.percent': '87', cpu: '7', load_1m: '0.42', 'disk.used_percent': '31.50', uptime: '12d' }, { id: 'n-bbbb', name: 'es-2', ip: '10.0.0.12', version: '8.17.0', 'node.role': 'cdfhilmrstw', master: '-', 'heap.percent': '38', 'ram.percent': '85', cpu: '5', load_1m: '0.30', 'disk.used_percent': '29.10', uptime: '12d' }];
  const health = { cluster_name: 'prod-logs', status: 'green', timed_out: false, number_of_nodes: 2, number_of_data_nodes: 2, active_primary_shards: 120, active_shards: 240, relocating_shards: 0, initializing_shards: 0, unassigned_shards: 0, number_of_pending_tasks: 0, active_shards_percent_as_number: 100.0 };
  const aliases = [{ alias: 'logs', index: 'logs-120', filter: '-', 'routing.index': '-', 'routing.search': '-', is_write_index: 'true' }, { alias: 'logs', index: 'logs-119', filter: '-', 'routing.index': '-', 'routing.search': '-', is_write_index: 'false' }];
  const dataStreams = [{ name: 'metrics-app', timestamp_field: { name: '@timestamp' }, indices: [{ index_name: '.ds-metrics-app-2026.12.01-000001', index_uuid: 'ds1' }], generation: 1, status: 'GREEN', template: 'metrics-app', ilm_policy: 'metrics', hidden: false, system: false }];
  const templates = [{ name: 'metrics-app', index_template: { index_patterns: ['metrics-app*'], priority: 200, version: 3, composed_of: ['metrics-mappings'], data_stream: {}, _meta: { owner: 'platform' } } }];
  const handler = (req) => {
    if (req.headers.authorization !== `ApiKey ${KEY}` && req.headers.authorization !== `Basic ${Buffer.from('elastic:secret').toString('base64')}`) return { status: 401, json: { error: { type: 'security_exception', reason: 'unable to authenticate with provided credentials and anonymous access is not allowed for this request' }, status: 401 } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: { reason: 'no master' }, status: 503 } };
    switch (req.path) {
      case '/': return { json: { name: 'es-1', cluster_name: 'prod-logs', version: { number: '8.17.0' }, tagline: 'You Know, for Search' } };
      case '/_cat/indices': {
        if (req.query.get('format') !== 'json') return { status: 400, json: { error: { reason: 'text answer' } } };
        return { json: req.query.get('expand_wildcards') === 'all' ? [...indices, hidden] : indices };
      }
      case '/_cat/nodes': return { json: nodes };
      case '/_cluster/health': return { json: health };
      case '/_cat/aliases': return { json: aliases };
      case '/_data_stream': return { json: { data_streams: dataStreams } };
      case '/_index_template': return { json: { index_templates: templates } };
      default: return { status: 404, json: { error: { reason: `no handler found for uri [${req.path}]` }, status: 404 } };
    }
  };
  const advance = () => { indices.push(idx(121)); indices[0]['docs.count'] = '5555'; health.status = 'yellow'; health.unassigned_shards = 1; };
  return { handler, key: KEY, advance };
};

module.exports = { createElasticsearchApi, ORIGIN };
