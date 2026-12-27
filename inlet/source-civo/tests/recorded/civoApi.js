'use strict';
// Recorded Civo API (v2) for the tests, written by hand in the shape of
// Civo's API reference (www.civo.com/api); NOT captured from a real account.
// Every name in it is made up.
//
// Bearer key on https://api.civo.com/v2, region in the query. Instances and
// clusters answer { page, per_page, pages, items }; the other lists are plain
// arrays. Errors are { code, reason }; one 429 on the way.

const ORIGIN = 'https://api.civo.com';
const KEY = 'CIVOKEY123';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');

const createCivoApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const data = { LON1: { instances: [], clusters: [] }, FRA1: { instances: [], clusters: [] } };
  const addInstance = (region, t) => { const l = data[region].instances; l.push({ id: `${region}-i${l.length + 1}`, hostname: `node-${l.length + 1}`, account_id: 'acc1', size: 'g3.small', status: 'ACTIVE', source_type: 'diskimage', source_id: 'ubuntu-jammy', network_id: 'n1', firewall_id: 'f1', initial_user: 'civo', public_ip: '192.0.2.5', private_ip: '10.0.0.5', cpu_cores: 1, ram_mb: 2048, disk_gb: 25, tags: ['web'], notes: '', created_at: iso(t) }); };
  for (let k = 0; k < 130; k += 1) addInstance('LON1', T0 + k * 60000);
  addInstance('FRA1', T0);
  data.LON1.clusters.push({ id: 'k1', name: 'prod', version: '1.30.5-k3s1', kubernetes_version: '1.30.5-k3s1', status: 'ACTIVE', ready: true, cluster_type: 'k3s', num_target_nodes: 3, target_nodes_size: 'g4s.kube.medium', api_endpoint: 'https://192.0.2.9:6443', master_ip: '192.0.2.9', dns_entry: 'k1.k8s.civo.com', network_id: 'n1', firewall_id: 'f1', pools: [{ id: 'p1', count: 3 }], installed_applications: [], built_at: iso(T0), created_at: iso(T0) });
  const simple = (region) => ({
    networks: [{ id: `${region}-n1`, name: 'default', label: 'Default', default: true, cidr: '10.0.0.0/24', status: 'Active', ipv4_enabled: true, ipv6_enabled: false }],
    firewalls: [{ id: `${region}-f1`, name: 'default', network_id: `${region}-n1`, rules_count: 3, instance_count: 1, cluster_count: 0, loadbalancer_count: 0 }],
    volumes: region === 'LON1' ? [{ id: 'v1', name: 'data', network_id: 'n1', cluster_id: '', instance_id: 'LON1-i1', mountpoint: '/dev/sdb', size_gigabytes: 20, status: 'attached', created_at: iso(T0) }] : [],
    loadbalancers: region === 'LON1' ? [{ id: 'lb1', name: 'web', algorithm: 'round_robin', network_id: 'n1', firewall_id: 'f1', cluster_id: '', public_ip: '192.0.2.7', private_ip: '10.0.0.7', state: 'available', backends: [{ ip: '10.0.0.5', source_port: 80 }] }] : [],
  });
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 'authentication_invalid_key', reason: 'The API key provided is invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'too_many_requests', reason: 'Slow down' } };
    if (req.path === '/v2/quota') return { json: { id: 'q1', instance_count_limit: 200, instance_count_usage: 131 } };
    const region = req.query.get('region');
    if (!data[region]) return { status: 400, json: { code: 'region_not_found', reason: 'Unknown region' } };
    const p = req.path.replace('/v2/', '');
    if (p === 'instances' || p === 'kubernetes/clusters') {
      const l = p === 'instances' ? data[region].instances : data[region].clusters;
      const per = Number(req.query.get('per_page') || 20);
      const page = Number(req.query.get('page') || 1);
      return { json: { page, per_page: per, pages: Math.max(1, Math.ceil(l.length / per)), items: l.slice((page - 1) * per, page * per) } };
    }
    const l = simple(region)[p];
    return l ? { json: l } : { status: 404, json: { code: 'not_found', reason: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addInstance('LON1', Date.now() - 1000) };
};

module.exports = { createCivoApi, ORIGIN };
