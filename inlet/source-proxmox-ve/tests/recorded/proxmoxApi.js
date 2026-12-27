'use strict';
// Recorded Proxmox VE API for the tests, written by hand in the shape of the
// Proxmox VE API viewer (pve.proxmox.com/pve-docs/api-viewer); NOT captured
// from a real cluster. Every name and address in it is made up.
//
// Authorization: PVEAPIToken=user@realm!name=secret. Answers are { data };
// lists come whole. Times are Unix seconds; flags are 0 or 1. Errors are
// { data: null, message }; one 429.

const ORIGIN = 'https://pve.example.com:8006';
const ID = 'inlet@pve!reader';
const SECRET = '6b0c3f2e-recorded';

const createProxmoxApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 5 * 86400;
  const nodes = ['pve1', 'pve2'].map((n, k) => ({ node: n, id: `node/${n}`, type: 'node', status: 'online', level: '', cpu: 0.05 + k / 100, maxcpu: 16, mem: 8e9, maxmem: 64e9, disk: 2e10, maxdisk: 1e11, uptime: 86400 * (k + 1), ssl_fingerprint: 'AA:BB' }));
  const guest = (type, vmid, name, node, status, extra = {}) => ({ id: `${type}/${vmid}`, type, vmid, name, node, status, template: 0, cpu: status === 'running' ? 0.12 : 0, maxcpu: 2, mem: 1e9, maxmem: 4e9, disk: 0, maxdisk: 3.2e10, netin: 1000, netout: 2000, uptime: status === 'running' ? 3600 : 0, ...extra });
  const guests = [guest('qemu', 100, 'web', 'pve1', 'running', { tags: 'prod;web', pool: 'prod', hastate: 'started' }), guest('qemu', 101, 'win-template', 'pve1', 'stopped', { template: 1 }), guest('lxc', 200, 'dns', 'pve2', 'running')];
  const storage = [{ id: 'storage/pve1/local', type: 'storage', storage: 'local', node: 'pve1', plugintype: 'dir', status: 'available', content: 'iso,vztmpl,backup', shared: 0, disk: 1e10, maxdisk: 1e11 }, { id: 'storage/pve2/local', type: 'storage', storage: 'local', node: 'pve2', plugintype: 'dir', status: 'available', content: 'iso,vztmpl,backup', shared: 0, disk: 2e10, maxdisk: 1e11 }];
  const task = (k, type, id, status) => ({ upid: `UPID:pve1:000${k}:00AB:${(T0 + k).toString(16).toUpperCase()}:${type}:${id}:root@pam:`, node: 'pve1', type, id, user: 'root@pam', status, starttime: T0 + k * 60, endtime: status ? T0 + k * 60 + 30 : undefined });
  const tasks = [task(1, 'qmstart', '100', 'OK'), task(2, 'vzdump', '200', 'OK')];
  const pools = [{ poolid: 'prod', comment: 'Production guests' }];
  const users = [{ userid: 'root@pam', enable: 1, expire: 0, 'realm-type': 'pam', email: 'admin@example.com' }, { userid: 'inlet@pve', enable: 1, expire: 0, firstname: 'Inlet', lastname: 'Reader', 'realm-type': 'pve', tokens: [{ tokenid: 'reader' }] }];
  const handler = (req) => {
    if (req.headers.authorization !== `PVEAPIToken=${ID}=${SECRET}`) return { status: 401, json: { data: null, message: 'authentication failure' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { data: null, message: 'too many requests' } };
    const p = req.path.replace('/api2/json', '');
    if (p === '/version') return { json: { data: { version: '8.3.2', release: '8.3', repoid: '3e76eec2' } } };
    if (p === '/nodes') return { json: { data: nodes } };
    if (p === '/cluster/resources') {
      const type = req.query.get('type');
      if (type === 'vm') return { json: { data: guests } };
      if (type === 'storage') return { json: { data: storage } };
      return { json: { data: [...nodes, ...guests, ...storage] } };
    }
    if (p === '/cluster/tasks') return { json: { data: tasks } };
    if (p === '/pools') return { json: { data: pools } };
    if (p === '/access/users') return { json: { data: users } };
    return { status: 501, json: { data: null, message: `Method 'GET ${p}' not implemented` } };
  };
  const advance = () => {
    guests[2] = { ...guests[2], status: 'stopped', uptime: 0, cpu: 0 };
    guests.push(guest('lxc', 201, 'proxy', 'pve2', 'running'));
    tasks.push(task(3, 'vzcreate', '201', 'OK'));
  };
  return { handler, id: ID, secret: SECRET, advance };
};

module.exports = { createProxmoxApi, ORIGIN };
