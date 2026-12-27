'use strict';
// Recorded Intruder API v1 for the tests, written by hand in the shape of
// Intruder's API reference (developers.intruder.io: targets, scans, issues and
// an issue's occurrences); NOT captured from a real account. Every target and
// finding in it is made up.
//
// Bearer API token. Lists answer { count, next, previous, results }, paged
// with limit and offset; next is the absolute address of the next page.

const ORIGIN = 'https://api.intruder.io';
const TOKEN = 'intruderRecordedToken01';

const createIntruderApi = () => {
  let calls = 0;
  const targets = [
    { id: 1, address: 'acme.example', display_address: 'acme.example', ip_address: '203.0.113.10', hostnames: ['acme.example', 'www.acme.example'], has_api_schemas: false, has_authentications: true, last_scanned: '2026-12-20T03:10:00Z', license_type: 'infrastructure', waf_provider: null, waf_interference: false, tags: ['prod'], target_status: 'live', target_type: 'external' },
    { id: 2, address: '10.0.0.5', display_address: '10.0.0.5', ip_address: '10.0.0.5', hostnames: [], has_api_schemas: false, has_authentications: false, last_scanned: null, license_type: 'infrastructure', waf_provider: null, waf_interference: null, tags: null, target_status: 'unscanned', target_type: 'internal' },
    { id: 3, address: 'api.acme.example', display_address: 'api.acme.example', ip_address: '203.0.113.11', hostnames: ['api.acme.example'], has_api_schemas: true, has_authentications: true, last_scanned: '2026-12-20T03:40:00Z', license_type: 'application', waf_provider: 'Cloudflare', waf_interference: true, tags: ['prod', 'api'], target_status: 'live', target_type: 'external' },
  ];
  const scans = [{ id: 501, status: 'completed', created_at: '2026-12-20T03:00:00Z', name: 'Weekly scan', target_addresses: ['acme.example', 'api.acme.example'], scan_type: 'scheduled', throttled: false, web_ports_only: false, schedule_period: 'weekly', start_time: '2026-12-20T03:00:05Z', completed_time: '2026-12-20T03:42:00Z' }];
  const issue = (id, sev, title, cat) => ({ id, severity: sev, title, description: `${title} was found.`, remediation: 'Upgrade to the latest version.', occurrences: `${ORIGIN}/v1/issues/${id}/occurrences/`, exploit_likelihood: sev === 'critical' ? 'likely' : null, cvss_score: sev === 'critical' ? 9.8 : 5.3, first_seen_at: '2026-12-13T03:20:00Z', vulnerability_category: cat });
  const issues = [issue(9001, 'critical', 'OpenSSH remote code execution', 'Patching'), issue(9002, 'medium', 'TLS 1.0 enabled', 'Encryption')];
  const occ = (oid, target, port) => ({ id: oid + 70000, occurrence_id: oid, target, display_address: target, port, protocol: 'tcp', extra_info: { banner: 'OpenSSH_8.9' }, age: '7 days', snoozed: false, snooze_reason: null, snooze_until: null, snooze_details: null, exploit_likelihood: null, cvss_score: null, first_seen_at: '2026-12-13T03:20:00Z', target_last_scanned_at: '2026-12-20T03:10:00Z', cves: ['CVE-2026-00001'] });
  const occurrences = { 9001: [occ(1, 'acme.example', 22), occ(2, 'api.acme.example', 22)], 9002: [occ(3, 'acme.example', 443)] };
  const page = (items, req) => {
    const limit = Math.min(Number(req.query.get('limit') || 25), 2);
    const offset = Number(req.query.get('offset') || 0);
    const more = offset + limit < items.length;
    return { json: { count: items.length, next: more ? `${ORIGIN}${req.path}?limit=${limit}&offset=${offset + limit}` : null, previous: null, results: items.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/v1/targets/') return page(targets, req);
    if (req.path === '/v1/scans/') return page(scans, req);
    if (req.path === '/v1/issues/') return page(issues, req);
    const m = req.path.match(/^\/v1\/issues\/(\d+)\/occurrences\/$/);
    if (m && occurrences[m[1]]) return page(occurrences[m[1]], req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  const advance = () => {
    occurrences[9002].push(occ(4, 'api.acme.example', 443));
    scans.push({ ...scans[0], id: 502, created_at: '2026-12-27T03:00:00Z', start_time: '2026-12-27T03:00:05Z', completed_time: null, status: 'in_progress' });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createIntruderApi, ORIGIN };
