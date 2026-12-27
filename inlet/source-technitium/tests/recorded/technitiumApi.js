'use strict';
// Recorded Technitium DNS Server HTTP API for the tests, written by hand in the
// shape of Technitium's API documentation (APIDOCS.md in its repository); NOT
// captured from a real server. Every name, address and key in it is made up.
//
// The token goes in the query. Every answer is HTTP 200 with { status,
// response } or { status: 'error' | 'invalid-token', errorMessage }. Zones
// page with pageNumber and zonesPerPage.

const ORIGIN = 'http://dns.example.com:5380';
const TOKEN = 'tdns-recorded';

const createTechnitiumApi = () => {
  let calls = 0;
  const zone = (k) => ({ name: k === 0 ? '0.in-addr.arpa' : `zone${k}.example`, type: 'Primary', internal: k === 0, dnssecStatus: k === 1 ? 'SignedWithNSEC' : 'Unsigned', soaSerial: 100 + k, expiry: null, isExpired: false, syncFailed: false, notifyFailed: false, lastModified: '2026-12-01T10:00:00.1234567Z', disabled: false, catalog: '' });
  const zones = Array.from({ length: 101 }, (_, k) => zone(k));
  const records = {
    'zone1.example': [
      { disabled: false, name: 'zone1.example', type: 'SOA', ttl: 900, rData: { primaryNameServer: 'ns1.zone1.example', responsiblePerson: 'admin.zone1.example', serial: 101 }, dnssecStatus: 'Unknown', lastUsedOn: '0001-01-01T00:00:00', lastModified: '2026-12-01T10:00:00Z' },
      { disabled: false, name: 'www.zone1.example', type: 'A', ttl: 300, rData: { ipAddress: '192.0.2.1' }, dnssecStatus: 'Unknown', comments: 'web', lastModified: '2026-12-01T10:00:00Z' },
      { disabled: true, name: 'www.zone1.example', type: 'A', ttl: 300, rData: { ipAddress: '192.0.2.2' }, dnssecStatus: 'Unknown', lastModified: '2026-12-01T10:00:00Z' },
    ],
  };
  const leases = [{ scope: 'Default', type: 'Dynamic', hardwareAddress: '00-11-22-33-44-55', clientIdentifier: '1-001122334455', address: '192.168.1.5', hostName: 'laptop.local', leaseObtained: '12/20/2026 10:00:00', leaseExpires: '12/20/2026 11:00:00' }];
  const apps = [{ name: 'Query Logs (Sqlite)', version: '6.0', dnsApps: [{ classPath: 'QueryLogsSqlite.App', description: 'Logs DNS queries', isAppRecordRequestHandler: false, isQueryLogger: true }] }];
  const stats = { totalQueries: 1000, totalNoError: 900, totalServerFailure: 5, totalNxDomain: 80, totalRefused: 15, totalAuthoritative: 300, totalRecursive: 400, totalCached: 200, totalBlocked: 100, totalDropped: 0, totalClients: 12, zones: 101, cachedEntries: 4000, allowedZones: 0, blockedZones: 3, allowListZones: 0, blockListZones: 250000 };
  const ok = (response) => ({ json: { status: 'ok', response } });
  const handler = (req) => {
    if (req.query.get('token') !== TOKEN) return { json: { status: 'invalid-token', errorMessage: 'Invalid token or session expired.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    if (req.path === '/api/zones/list') {
      const per = Number(req.query.get('zonesPerPage') || zones.length); const p = Number(req.query.get('pageNumber') || 1);
      return ok({ pageNumber: p, totalPages: Math.ceil(zones.length / per), totalZones: zones.length, zones: zones.slice((p - 1) * per, p * per) });
    }
    if (req.path === '/api/zones/records/get') {
      const z = req.query.get('zone');
      if (z !== req.query.get('domain') || req.query.get('listZone') !== 'true') return { json: { status: 'error', errorMessage: 'Bad request' } };
      if (!zones.some((x) => x.name === z)) return { json: { status: 'error', errorMessage: `No such zone was found: ${z}` } };
      return ok({ zone: zones.find((x) => x.name === z), records: records[z] || [] });
    }
    if (req.path === '/api/dhcp/leases/list') return ok({ leases });
    if (req.path === '/api/apps/list') return ok({ apps });
    if (req.path === '/api/dashboard/stats/get') return req.query.get('type') === 'LastDay' ? ok({ stats, mainChartData: {}, topClients: [] }) : { json: { status: 'error', errorMessage: 'Unknown stats type' } };
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => { records['zone1.example'].push({ disabled: false, name: 'mail.zone1.example', type: 'MX', ttl: 3600, rData: { preference: 10, exchange: 'mx.zone1.example' }, dnssecStatus: 'Unknown', lastModified: '2026-12-21T10:00:00Z' }); stats.totalQueries = 2000; };
  return { handler, key: TOKEN, advance };
};

module.exports = { createTechnitiumApi, ORIGIN };
