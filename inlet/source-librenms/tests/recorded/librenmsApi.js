'use strict';
// Recorded LibreNMS API v0 for the tests, written by hand in the shape of
// LibreNMS's API documentation (docs.librenms.org/API); NOT captured from a
// real server. Every host and address in it is made up.
//
// X-Auth-Token header. Answers are { status: 'ok', <list>: [...], count };
// the event log pages with limit and start (an offset) and gives total.

const ORIGIN = 'https://librenms.example.com';
const TOKEN = 'librenms_recorded';

const createLibrenmsApi = () => {
  let calls = 0;
  const t = (k) => `2026-10-01 ${String(Math.floor(k / 60) % 24).padStart(2, '0')}:${String(k % 60).padStart(2, '0')}:00`;
  const device = (k) => ({ device_id: k, hostname: `sw${k}.example.net`, sysName: `sw${k}`, display: null, ip: `10.0.3.${k}`, type: 'network', os: 'ios', version: '15.2', hardware: 'WS-C2960', serial: `FOC${k}`, features: null, sysDescr: 'Cisco IOS', location: 'Rack 1', location_id: 1, status: k === 2 ? 0 : 1, status_reason: k === 2 ? 'icmp' : '', disabled: 0, ignore: 0, uptime: 86400 * k, last_polled: '2026-10-01 08:00:00', last_discovered: '2026-10-01 06:00:00', inserted: '2026-09-01 10:00:00' });
  const devices = [1, 2].map(device);
  const ports = [{ port_id: 10, device_id: 1, ifIndex: 1, ifName: 'Gi0/1', ifAlias: 'uplink', ifDescr: 'GigabitEthernet0/1', ifType: 'ethernetCsmacd', ifSpeed: 1000000000, ifMtu: 1500, ifAdminStatus: 'up', ifOperStatus: 'up', ifPhysAddress: 'aabbccddee01', ifInOctets: 123456789, ifOutOctets: 987654321, ifInErrors: 0, ifOutErrors: 2, ifLastChange: 1000, poll_time: 1790000000, deleted: 0, disabled: 0, ignore: 0 }];
  const alerts = [{ id: 7, device_id: 2, rule_id: 1, hostname: 'sw2.example.net', name: 'Device Down! Due to no ICMP response.', severity: 'critical', state: 1, alerted: 1, open: 1, note: '', timestamp: '2026-10-01 07:59:00' }];
  const rules = [{ id: 1, name: 'Device Down! Due to no ICMP response.', severity: 'critical', disabled: 0, notes: '', query: 'SELECT * FROM devices WHERE ...', builder: { condition: 'AND', rules: [] }, extra: { mute: false, count: '-1', delay: 300 }, proc: '', invert_map: 0 }];
  const ev = (k) => ({ event_id: k, device_id: (k % 2) + 1, hostname: `sw${(k % 2) + 1}.example.net`, sysName: `sw${(k % 2) + 1}`, datetime: t(k), message: `Port Gi0/${k} changed`, type: 'interface', reference: String(k), username: '', severity: 3 });
  const logs = Array.from({ length: 501 }, (_, k) => ev(k + 1));
  const groups = [{ id: 1, name: 'Switches', desc: 'All switches', type: 'dynamic', rules: { condition: 'AND', rules: [] }, pattern: null }];
  const locations = [{ id: 1, location: 'Rack 1', lat: 41.99, lng: 21.43, timestamp: '2026-09-01 10:00:00', fixed_coordinates: 1 }];
  const ok = (key, list, extra = {}) => ({ json: { status: 'ok', [key]: list, count: list.length, ...extra } });
  const handler = (req) => {
    if (req.headers['x-auth-token'] !== TOKEN) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/v0/system') return ok('system', [{ local_ver: '24.10.1', php_ver: '8.3' }]);
    if (req.path === '/api/v0/devices') return ok('devices', devices);
    if (req.path === '/api/v0/ports') return ok('ports', ports);
    if (req.path === '/api/v0/alerts') return ok('alerts', alerts);
    if (req.path === '/api/v0/rules') return ok('rules', rules);
    if (req.path === '/api/v0/logs/eventlog') {
      const limit = Number(req.query.get('limit') || 50); const start = Number(req.query.get('start') || 0);
      return ok('logs', logs.slice(start, start + limit), { total: logs.length });
    }
    if (req.path === '/api/v0/devicegroups') return ok('groups', groups);
    if (req.path === '/api/v0/resources/locations') return ok('locations', locations);
    return { status: 404, json: { status: 'error', message: 'Not found' } };
  };
  const advance = () => { devices.push(device(3)); logs.push(ev(502)); };
  return { handler, key: TOKEN, advance };
};

module.exports = { createLibrenmsApi, ORIGIN };
