'use strict';
// Recorded Consul HTTP API v1 for the tests, written by hand in the shape of
// Consul's API documentation (developer.hashicorp.com/consul/api-docs); NOT
// captured from a real datacenter. Every name and address in it is made up.
//
// X-Consul-Token header. Catalog and health lists come whole as arrays; a
// node's services come under Services in /catalog/node-services/:node.

const ORIGIN = 'https://consul.example.com';
const TOKEN = 'consul_recorded';

const createConsulApi = () => {
  let calls = 0;
  const node = (k) => ({ ID: `id-${k}`, Node: `node-${k}`, Address: `10.0.1.${k}`, Datacenter: 'dc1', TaggedAddresses: { lan: `10.0.1.${k}` }, Meta: { 'consul-network-segment': '' }, CreateIndex: k, ModifyIndex: k + 10 });
  const nodes = [1, 2].map(node);
  const svc = (n, name, port) => ({ ID: `${name}-${n}`, Service: name, Kind: '', Tags: ['v1'], Address: '', Port: port, Meta: {}, Namespace: 'default', Partition: 'default', CreateIndex: 30, ModifyIndex: 31 });
  const services = { 'node-1': [svc(1, 'web', 8080), svc(1, 'api', 9090)], 'node-2': [svc(2, 'web', 8080)] };
  const check = (n, id, status, service = '') => ({ Node: n, CheckID: id, Name: id, Status: status, Notes: '', Output: 'HTTP GET: 200 OK', ServiceID: service, ServiceName: service.split('-')[0], ServiceTags: [], Type: service ? 'http' : '', Namespace: 'default', CreateIndex: 40, ModifyIndex: 41 });
  const checks = [check('node-1', 'serfHealth', 'passing'), check('node-1', 'service:web-1', 'passing', 'web-1'), check('node-2', 'service:web-2', 'critical', 'web-2')];
  const members = [{ Name: 'node-1', Addr: '10.0.1.1', Port: 8301, Tags: { role: 'consul', dc: 'dc1' }, Status: 1, ProtocolCur: 2, DelegateCur: 4 }];
  const handler = (req) => {
    if (req.headers['x-consul-token'] !== TOKEN) return { status: 403, text: 'Permission denied: token with AccessorID ... lacks permission' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'rate limit exceeded' };
    if (req.path === '/v1/agent/self') return { json: { Config: { Datacenter: 'dc1', NodeName: 'node-1', Version: '1.17.1' } } };
    if (req.path === '/v1/catalog/nodes') return { json: nodes };
    const m = req.path.match(/^\/v1\/catalog\/node-services\/(.+)$/);
    if (m) { const n = decodeURIComponent(m[1]); return { json: { Node: nodes.find((x) => x.Node === n), Services: services[n] || [] } }; }
    if (req.path === '/v1/health/state/any') return { json: checks };
    if (req.path === '/v1/agent/members') return { json: members };
    return { status: 404, text: 'Not found' };
  };
  const advance = () => { nodes.push(node(3)); services['node-3'] = [svc(3, 'db', 5432)]; checks.push(check('node-3', 'serfHealth', 'passing')); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createConsulApi, ORIGIN };
