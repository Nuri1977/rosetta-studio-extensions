'use strict';
// Recorded LibreNMS API v0 for the tests, written by hand in the shape of the
// LibreNMS API documentation (docs.librenms.org/API); NOT captured from a real
// server. Every host name and ID in it is made up.
//
// X-Auth-Token header. Answers are { status, <list>, count }; the event log
// pages with start and limit and filters with from.

const ORIGIN = 'https://librenms.example.com';
const TOKEN = 'librenms_recorded';

const createLibrenmsApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01 ${String(8 + Math.floor(k / 60)).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00`;
  const device = (k) => ({ device_id: k, hostname: `sw${k}.example.net`, sysName: `sw${k}`, display: null, ip: `10.0.0.${k}`, hardware: 'C9300', os: 'iosxe', version: '17.9', serial: `S${k}`, sysDescr: 'Made up.', status: true, status_reason: '', uptime: 86400 * k, location: 'Rack A', location_id: 1, lat: 41.99, lng: 21.43, type: 'network', disabled: false, ignore: false, snmpver: 'v2c', port: 161, transport: 'udp', purpose: null, notes: null, last_polled: '2026-10-01 08:00:00', last_discovered: '2026-10-01 06:00:00' });
  const devices = [1, 2].map(device);
  const ports = [{ port_id: 11, device_id: 1, ifName: 'Gi1/0/1', ifAlias: 'uplink', ifDescr: 'GigabitEthernet1/0/1', ifType: 'ethernetCsmacd', ifSpeed: 1000000000, ifMtu: 1500, ifPhysAddress: 'aabbccddeeff', ifOperStatus: 'up', ifAdminStatus: 'up', ifInOctets_rate: 1250, ifOutOctets_rate: 900, ifInErrors_rate: 0, ifOutErrors_rate: 0, ifLastChange: 12345, poll_time: 1790000000, deleted: 0, disabled: 0, ignore: 0 }];
  const alerts = [{ id: 1, device_id: 2, rule_id: 1, hostname: 'sw2.example.net', name: 'Device down', severity: 'critical', state: 1, alerted: 1, open: 1, note: '', info: '', timestamp: '2026-10-01 07:00:00' }];
  const rules = [{ id: 1, name: 'Device down', severity: 'critical', disabled: 0, rule: '', query: 'SELECT * FROM devices WHERE status = 0', builder: { condition: 'AND', rules: [] }, extra: { mute: false, count: -1, delay: 300 }, proc: null, notes: null }];
  const groups = [{ id: 1, name: 'Core', desc: 'Core switches', type: 'dynamic', rules: { condition: 'AND', rules: [] }, pattern: null }];
  const locations = [{ id: 1, location: 'Rack A', lat: 41.99, lng: 21.43, timestamp: '2026-09-01 10:00:00', fixed_coordinates: 1 }];
  const ev = (k) => ({ event_id: k, device_id: (k % 2) + 1, hostname: `sw${(k % 2) + 1}.example.net`, sysName: `sw${(k % 2) + 1}`, host: (k % 2) + 1, datetime: t(k), message: `Event ${k}`, type: 'interface', reference: null, username: null, severity: 3 });
  const events = Array.from({ length: 101 }, (_, k) => ev(k + 1));
  const ok = (key, rows) => ({ json: { status: 'ok', [key]: rows, count: rows.length } });
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== TOKEN) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/v0/system') return { json: { status: 'ok', system: [{ local_ver: '24.10.0', db_schema: '2024_10_01', php_ver: '8.3' }], count: 1 } };
    if (req.path === '/api/v0/devices') return ok('devices', devices);
    if (req.path === '/api/v0/ports') return ok('ports', ports);
    if (req.path === '/api/v0/alerts') return ok('alerts', alerts);
    if (req.path === '/api/v0/rules') return ok('rules', rules);
    if (req.path === '/api/v0/devicegroups') return ok('groups', groups);
    if (req.path === '/api/v0/locations') return ok('locations', locations);
    if (req.path === '/api/v0/logs/eventlog') {
      const from = req.query.get('from'); const s = Number(req.query.get('start') || 0); const l = Number(req.query.get('limit') || 50);
      const rows = events.filter((e) => !from || e.datetime >= from);
      return { json: { status: 'ok', message: '', count: Math.min(l, Math.max(0, rows.length - s)), total: rows.length, logs: rows.slice(s, s + l) } };
    }
    return { status: 404, json: { status: 'error', message: 'Not found' } };
  };
  const advance = () => { events.push(ev(102)); devices.push(device(3)); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createLibrenmsApi, ORIGIN };
