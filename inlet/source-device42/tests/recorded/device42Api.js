'use strict';
// Recorded Device42 API for the tests, written by hand in the shape of its API
// reference (api.device42.com, version 1.0: devices/all, ips, buildings,
// customers, software); NOT captured from a real appliance. Every device in it
// is made up.
//
// HTTP basic sign-in. Lists answer { <List>, total_count, offset, limit },
// paged with limit and offset.

const ORIGIN = 'https://d42.example.com';
const USER = 'inlet-reader';
const PASS = 'recorded-pass-42';

const createDevice42Api = () => {
  let calls = 0;
  const dev = (id, name, type, os, upd) => ({ device_id: id, name, type, serial_no: `SN-${id}`, asset_no: `A-${id}`, uuid: `uuid-${id}`, hw_model: type === 'virtual' ? null : 'ProLiant DL360', manufacturer: type === 'virtual' ? null : 'HPE', os, osver: '22.04', in_service: true, service_level: 'Production', customer: 'Finance', building: 'HQ', room: 'Server room 1', rack: type === 'virtual' ? null : 'R1', virtual_host_name: type === 'virtual' ? 'esx-01' : null, cpucount: 2, cpucore: 16, ram: 65536, ip_addresses: [{ ip: `10.1.0.${id}`, label: 'eth0', subnet: '10.1.0.0/24' }], tags: ['prod'], last_updated: upd, custom_fields: [] });
  const devices = [dev(11, 'esx-01', 'physical', 'VMware ESXi', '2026-11-01T10:00:00.000Z'), dev(12, 'app-01', 'virtual', 'Ubuntu', '2026-11-02T10:00:00.000Z'), dev(13, 'db-01', 'physical', 'Ubuntu', '2026-11-03T10:00:00.000Z')];
  const ips = [{ id: 501, ip: '10.1.0.11', label: 'eth0', type: 'static', available: 'no', subnet: 'Servers', subnet_id: 7, mac_address: '00:11:22:33:44:11', device: 'esx-01', device_id: 11, notes: '', last_updated: '2026-11-01T10:00:00.000Z' }, { id: 502, ip: '10.1.0.12', label: 'eth0', type: 'static', available: 'no', subnet: 'Servers', subnet_id: 7, mac_address: null, device: 'app-01', device_id: 12, notes: '', last_updated: '2026-11-02T10:00:00.000Z' }];
  const buildings = [{ building_id: 1, name: 'HQ', address: '1 Main St', contact_name: 'Facilities', contact_phone: '555-0110', notes: '', groups: '' }];
  const customers = [{ id: 3, name: 'Finance', contact_info: 'fin@example.com', notes: '', groups: '' }];
  const software = [{ id: 81, name: 'PostgreSQL', vendor: 'PostgreSQL Global Development Group', software_type: 'managed', aliases: ['postgres'], notes: '' }];
  const list = (key, all, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 1000), 1000);
    const offset = Number(req.query.get('offset') || 0);
    return { json: { [key]: all.slice(offset, offset + limit), total_count: all.length, offset, limit } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, json: { code: 1, msg: 'Authentication failed.' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { msg: 'Busy' } };
    switch (req.path) {
      case '/api/1.0/devices/all/': return list('Devices', devices, req);
      case '/api/1.0/ips/': return list('ips', ips, req);
      case '/api/1.0/buildings/': return list('buildings', buildings, req);
      case '/api/1.0/customers/': return list('Customers', customers, req);
      case '/api/1.0/software/': return list('software', software, req);
      default: return { status: 404, json: { msg: 'Not found' } };
    }
  };
  const advance = () => {
    devices[1] = { ...devices[1], in_service: false, last_updated: '2026-12-20T10:00:00.000Z' };
    devices.push(dev(14, 'app-02', 'virtual', 'Ubuntu', '2026-12-21T10:00:00.000Z'));
  };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createDevice42Api, ORIGIN };
