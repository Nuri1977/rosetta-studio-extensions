'use strict';
// Recorded UniFi Site Manager API for the tests, written by hand in the shape
// of the API's documentation (developer.ui.com/site-manager-api); NOT captured
// from a real account. Every host, site, device and address in it is made up.
//
// X-API-Key header. Lists are { data, httpStatusCode, traceId, nextToken },
// paged with pageSize and nextToken; devices come grouped by host, ISP
// metrics grouped by site with a list of periods.

const ORIGIN = 'https://api.ui.com';
const KEY = 'ui-recorded';

const createUnifiApi = () => {
  let calls = 0;
  const host = (id, name) => ({ id, hardwareId: `hw-${id}`, type: 'console', ipAddress: '192.0.2.1', owner: true, isBlocked: false, registrationTime: '2025-01-10T08:00:00Z', lastConnectionStateChange: '2026-12-20T09:00:00Z', latestBackupTime: '2026-12-20T03:00:00Z', userData: { status: 'ACTIVE' }, reportedState: { name, hostname: name.toLowerCase(), version: '4.1.13', state: 'connected', firmwareVersion: '4.1.13' } });
  const hosts = [host('H1', 'Office'), host('H2', 'Home')];
  const site = (id, hostId, name) => ({ siteId: id, hostId, meta: { desc: 'default', gatewayMac: 'aa:bb:cc:00:00:01', name, timezone: 'Europe/Skopje' }, statistics: { counts: { totalDevice: 3, offlineDevice: 0 } }, permission: 'admin', isOwner: true });
  const sites = [site('S1', 'H1', 'Default')];
  const dev = (id, name, status) => ({ id, mac: `aa:bb:cc:00:00:${id.slice(1)}`, name, model: 'U7 Pro', shortname: 'U7PRO', ip: '192.0.2.10', productLine: 'network', status, version: '7.0.66', firmwareStatus: 'upToDate', updateAvailable: null, isConsole: false, isManaged: true, startupTime: '2026-12-01T00:00:00Z', adoptionTime: null, note: null, uidb: { guid: id } });
  const devices = [{ hostId: 'H1', hostName: 'Office', devices: [dev('D01', 'Lobby AP', 'online'), dev('D02', 'Desk switch', 'online')], updatedAt: '2026-12-20T10:00:00Z' }];
  const period = (iso, lat) => ({ data: { wan: { avgLatency: lat, download_kbps: 200000, downtime: 0, ispAsn: '64500', ispName: 'Example ISP', maxLatency: lat + 10, packetLoss: 0, upload_kbps: 50000, uptime: 100 } }, metricTime: iso, version: '1' });
  const metrics = [{ metricType: '1h', periods: [period('2026-12-20T08:00:00Z', 12), period('2026-12-20T09:00:00Z', 14)], hostId: 'H1', siteId: 'S1' }];
  const page = (req, all) => {
    const size = Number(req.query.get('pageSize') || 25);
    const from = Number(req.query.get('nextToken') || 0);
    const data = all.slice(from, from + size);
    return { json: { data, httpStatusCode: 200, traceId: 't1', nextToken: from + size < all.length ? String(from + size) : '' } };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { code: 'unauthorized', httpStatusCode: 401, message: 'unauthorized', traceId: 't0' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'rate_limit', httpStatusCode: 429, message: 'rate limit exceeded' } };
    if (req.path === '/v1/hosts') return page(req, hosts);
    if (req.path === '/v1/sites') return page(req, sites);
    if (req.path === '/v1/devices') return page(req, devices);
    if (req.path === '/ea/isp-metrics/1h' && req.query.get('duration') === '30d') return { json: { data: metrics, httpStatusCode: 200, traceId: 't2' } };
    return { status: 404, json: { code: 'not_found', httpStatusCode: 404, message: 'not found' } };
  };
  const advance = () => {
    sites.push(site('S2', 'H2', 'Home'));
    devices.push({ hostId: 'H2', hostName: 'Home', devices: [dev('D03', 'Garden AP', 'offline')], updatedAt: '2026-12-21T10:00:00Z' });
    metrics[0].periods.push(period('2026-12-20T10:00:00Z', 11));
  };
  return { handler, key: KEY, advance };
};

module.exports = { createUnifiApi, ORIGIN };
