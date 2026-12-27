'use strict';
// Recorded AdGuard Home /control API for the tests, written by hand in the
// shape of AdGuard Home's OpenAPI description (openapi/openapi.yaml in its
// repository); NOT captured from a real server. Every name and address in it
// is made up.
//
// Basic auth. The query log comes newest first, limit at a time; the next
// page is asked for with older_than set to the answer's oldest time.

const ORIGIN = 'https://adguard.example.com';
const AUTH = `Basic ${Buffer.from('admin:p@ss word').toString('base64')}`;

const createAdguardHomeApi = () => {
  let calls = 0;
  const t = (k) => new Date(Date.UTC(2026, 9, 1, 8, 0, 0) + k * 1000).toISOString().replace('Z', '123Z').replace('.000123Z', '.000123456Z');
  const entry = (k) => ({ answer: [{ type: 'A', value: '93.184.215.14', ttl: 300 }], client: `192.168.1.${(k % 3) + 10}`, client_info: { name: `host-${k % 3}`, whois: {} }, client_proto: '', elapsedMs: '0.512', question: { class: 'IN', name: `site${k}.example.com`, type: 'A' }, reason: k % 5 === 0 ? 'FilteredBlackList' : 'NotFilteredNotFound', rules: k % 5 === 0 ? [{ filter_list_id: 1, text: '||ads.example^' }] : [], status: 'NOERROR', time: t(k), upstream: 'https://dns10.quad9.net:443/dns-query', cached: k % 2 === 0 });
  const log = Array.from({ length: 501 }, (_, k) => entry(k + 1));
  const clients = { clients: [{ name: 'Laptop', ids: ['192.168.1.10'], tags: ['device_laptop'], use_global_settings: true, filtering_enabled: true, parental_enabled: false, safebrowsing_enabled: true, use_global_blocked_services: true, blocked_services: [], upstreams: [], ignore_querylog: false, ignore_statistics: false }], auto_clients: [{ name: 'tv.lan', ip: '192.168.1.20', source: 'rDNS', whois_info: {} }], supported_tags: [] };
  const filtering = { enabled: true, interval: 24, filters: [{ id: 1, name: 'AdGuard DNS filter', url: 'https://example.com/filter.txt', enabled: true, rules_count: 51234, last_updated: '2026-10-01T06:00:00Z' }], whitelist_filters: [], user_rules: [] };
  const rewrites = [{ domain: 'nas.lan', answer: '192.168.1.5' }];
  const stats = { time_units: 'hours', num_dns_queries: 12000, num_blocked_filtering: 1500, num_replaced_safebrowsing: 2, num_replaced_safesearch: 0, num_replaced_parental: 0, avg_processing_time: 0.0123, top_queried_domains: [{ 'example.com': 300 }], top_blocked_domains: [{ 'ads.example': 200 }], top_clients: [{ '192.168.1.10': 5000 }], top_upstreams_responses: [] };
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'too many requests' };
    if (req.path === '/control/status') return { json: { version: 'v0.107.55', running: true, protection_enabled: true } };
    if (req.path === '/control/querylog') {
      const limit = Number(req.query.get('limit') || 500); const older = req.query.get('older_than');
      const newest = [...log].reverse();
      const rows = (older ? newest.filter((e) => Date.parse(e.time) < Date.parse(older)) : newest).slice(0, limit);
      return { json: { data: rows, oldest: rows.length ? rows[rows.length - 1].time : '' } };
    }
    if (req.path === '/control/clients') return { json: clients };
    if (req.path === '/control/filtering/status') return { json: filtering };
    if (req.path === '/control/rewrite/list') return { json: rewrites };
    if (req.path === '/control/stats') return { json: stats };
    return { status: 404, text: '404 page not found' };
  };
  const advance = () => { log.push(entry(502)); rewrites.push({ domain: 'printer.lan', answer: '192.168.1.6' }); };
  return { handler, advance };
};

module.exports = { createAdguardHomeApi, ORIGIN };
