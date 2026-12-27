'use strict';
// Recorded DefectDojo API v2 for the tests, written by hand in the shape of
// DefectDojo's API v2 documentation (its OpenAPI schema and the docs at
// docs.defectdojo.com); NOT captured from a real server. Every product and
// finding in it is made up.
//
// Authorization: Token <key>. Lists are Django REST pages: count, next,
// previous, results, with limit and offset.

const ORIGIN = 'https://defectdojo.example.com';
const KEY = 'dd-recorded-key';

const createDefectdojoApi = () => {
  let calls = 0;
  const t = '2026-12-20T10:00:00.000000Z';
  const productTypes = [{ id: 1, name: 'Web apps', description: null, critical_product: true, key_product: false, created: t, updated: t, members: [1] }];
  const products = [{ id: 1, name: 'Shop', description: 'Web shop', prod_type: 1, business_criticality: 'high', platform: 'web', lifecycle: 'production', origin: 'internal', user_records: 5000, revenue: '100000.00', external_audience: true, internet_accessible: true, product_manager: 1, technical_contact: 2, team_manager: null, findings_count: 2, tags: ['pci'], created: t, enable_simple_risk_acceptance: false }, { id: 2, name: 'Intranet', description: '', prod_type: 1, business_criticality: 'low', platform: 'web', lifecycle: 'production', origin: 'internal', user_records: null, revenue: null, external_audience: false, internet_accessible: false, product_manager: null, technical_contact: null, team_manager: null, findings_count: 0, tags: [], created: t }];
  const engagements = [{ id: 1, name: 'CI scan', description: null, product: 1, engagement_type: 'CI/CD', status: 'In Progress', active: true, target_start: '2026-12-01', target_end: '2026-12-31', lead: 1, version: '1.4', build_id: '88', commit_hash: 'abc123', branch_tag: 'main', source_code_management_uri: null, tags: [], created: t, updated: t }];
  const tests = [{ id: 1, engagement: 1, title: null, test_type: 12, test_type_name: 'Trivy Scan', scan_type: 'Trivy Scan', target_start: t, target_end: t, environment: 1, lead: 1, version: null, build_id: null, commit_hash: null, branch_tag: null, percent_complete: 100, tags: [], created: t, updated: t }];
  const finding = (id, title, severity, active = true) => ({ id, test: 1, title, date: '2026-12-20', severity, numerical_severity: { Critical: 'S0', High: 'S1', Medium: 'S2', Low: 'S3' }[severity], cwe: 79, cvssv3: null, cvssv3_score: id === 1 ? 7.5 : null, description: `About ${title}`, mitigation: 'Upgrade', impact: null, references: null, active, verified: false, false_p: false, duplicate: false, duplicate_finding: null, out_of_scope: false, risk_accepted: false, under_review: false, is_mitigated: !active, mitigated: active ? null : '2026-12-21T09:00:00Z', reporter: 1, found_by: [12], component_name: 'openssl', component_version: '3.0.1', file_path: null, line: null, unique_id_from_tool: null, vuln_id_from_tool: `CVE-2026-000${id}`, vulnerability_ids: [{ vulnerability_id: `CVE-2026-000${id}` }], sla_expiration_date: '2027-01-19', last_status_update: t, last_reviewed: null, tags: [], created: t });
  const findings = [finding(1, 'openssl: buffer overflow', 'High'), finding(2, 'zlib: memory leak', 'Medium'), finding(3, 'curl: header injection', 'Low')];
  const endpoints = [{ id: 1, protocol: 'https', userinfo: null, host: 'shop.example.com', port: 443, path: '/', query: null, fragment: null, product: 1, tags: [] }];
  const users = [{ id: 1, username: 'admin', first_name: 'Ana', last_name: 'Admin', email: 'admin@example.com', is_active: true, is_superuser: true, last_login: t, date_joined: '2026-01-01T00:00:00Z' }];
  const page = (req, all, max = 100) => {
    const limit = Math.min(Number(req.query.get('limit') || 25), max);
    const offset = Number(req.query.get('offset') || 0);
    const url = (o) => `${ORIGIN}${req.path}?limit=${limit}&offset=${o}`;
    return { json: { count: all.length, next: offset + limit < all.length ? url(offset + limit) : null, previous: offset ? url(Math.max(0, offset - limit)) : null, results: all.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${KEY}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    const lists = { product_types: [productTypes], products: [products, 1], engagements: [engagements], tests: [tests], findings: [findings, 2], endpoints: [endpoints], users: [users] };
    const m = req.path.match(/^\/api\/v2\/(\w+)\/$/);
    if (!m || !lists[m[1]]) return { status: 404, json: { detail: 'Not found.' } };
    return page(req, ...lists[m[1]]);
  };
  const advance = () => { findings[0].active = false; findings[0].is_mitigated = true; findings.push(finding(4, 'libxml2: use after free', 'Critical')); };
  return { handler, key: KEY, advance };
};

module.exports = { createDefectdojoApi, ORIGIN };
