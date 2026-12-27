'use strict';
// Recorded PowerDNS Authoritative HTTP API (/api/v1) for the tests, written by
// hand in the shape of PowerDNS's API documentation (doc.powerdns.com/
// authoritative/http-api); NOT captured from a real server. Every name, key
// and address in it is made up.
//
// X-API-Key header. Lists come whole; a zone's record sets come with the zone.

const ORIGIN = 'https://ns1.example.com';
const KEY = 'pdns-recorded';

const createPowerdnsApi = () => {
  let calls = 0;
  const z = (name, dnssec) => ({ id: name, name, type: 'Zone', url: `/api/v1/servers/localhost/zones/${name}`, kind: 'Native', serial: 2026120101, notified_serial: 0, edited_serial: 2026120101, masters: [], dnssec, nsec3param: '', nsec3narrow: false, presigned: false, soa_edit: '', soa_edit_api: 'DEFAULT', api_rectify: false, account: '', catalog: '', last_check: 0 });
  const zones = [z('example.org.', true), z('example.net.', false)];
  const soa = (zn) => ({ name: zn, type: 'SOA', ttl: 3600, records: [{ content: `ns1.example.com. hostmaster.${zn} 2026120101 10800 3600 604800 3600`, disabled: false }], comments: [] });
  const rrsets = {
    'example.org.': [soa('example.org.'), { name: 'www.example.org.', type: 'A', ttl: 300, records: [{ content: '192.0.2.10', disabled: false }, { content: '192.0.2.11', disabled: false }], comments: [{ content: 'web pool', account: '', modified_at: 1790000000 }] }],
    'example.net.': [soa('example.net.')],
  };
  const keys = { 'example.org.': [{ type: 'Cryptokey', id: 1, keytype: 'csk', active: true, published: true, algorithm: 'ECDSAP256SHA256', bits: 256, flags: 257, dnskey: '257 3 13 AbCdEf==', ds: ['12345 13 2 abcdef'], cds: [] }] };
  const stats = [{ name: 'uptime', type: 'StatisticItem', value: '86400' }, { name: 'response-by-qtype', type: 'MapStatisticItem', value: [{ name: 'A', value: '120' }] }];
  const server = { type: 'Server', id: 'localhost', daemon_type: 'authoritative', version: '4.9.2', url: '/api/v1/servers/localhost', config_url: '/api/v1/servers/localhost/config{/config_setting}', zones_url: '/api/v1/servers/localhost/zones{/zone}' };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'slow down' };
    const p = decodeURIComponent(req.path);
    if (p === '/api/v1/servers') return { json: [server] };
    if (p === '/api/v1/servers/localhost') return { json: server };
    if (p === '/api/v1/servers/localhost/zones') return { json: zones };
    if (p === '/api/v1/servers/localhost/statistics') return { json: stats };
    const m = p.match(/^\/api\/v1\/servers\/localhost\/zones\/([^/]+)(\/cryptokeys)?$/);
    const zz = m && zones.find((x) => x.id === m[1]);
    if (zz && m[2]) return { json: keys[zz.id] || [] };
    if (zz) return { json: { ...zz, rrsets: rrsets[zz.id] } };
    return { status: 404, json: { error: 'Not Found' } };
  };
  const advance = () => { rrsets['example.net.'].push({ name: 'mail.example.net.', type: 'MX', ttl: 3600, records: [{ content: '10 mx.example.net.', disabled: false }], comments: [] }); };
  return { handler, key: KEY, advance };
};

module.exports = { createPowerdnsApi, ORIGIN };
