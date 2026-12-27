'use strict';
// Recorded Dependency-Track API for the tests, written by hand in the shape of
// Dependency-Track's REST API documentation (its OpenAPI spec and the docs at
// docs.dependencytrack.org); NOT captured from a real server. Every project,
// component and finding in it is made up.
//
// X-Api-Key header. Lists are plain arrays, paged with pageNumber and
// pageSize, with the full count in X-Total-Count. Times are milliseconds.

const ORIGIN = 'https://dtrack-api.example.com';
const KEY = 'odt_recordedkey';

const createDependencyTrackApi = () => {
  let calls = 0;
  const ms = Date.parse('2026-12-20T10:00:00Z');
  const project = (uuid, name, active, critical) => ({ uuid, name, version: '1.0', group: null, classifier: 'APPLICATION', description: null, purl: null, active, isLatest: true, parent: null, tags: [{ name: 'web' }], lastBomImport: ms, lastBomImportFormat: 'CycloneDX 1.5', lastInheritedRiskScore: critical * 10, metrics: { critical, high: 1, medium: 0, low: 0, unassigned: 0, vulnerabilities: critical + 1, components: 2, policyViolationsTotal: 1, inheritedRiskScore: critical * 10 } });
  const projects = [project('p1', 'shop', true, 1), project('p2', 'old-shop', false, 0)];
  const comp = (uuid, name, version, purl) => ({ uuid, name, version, group: null, purl, cpe: null, classifier: 'LIBRARY', isInternal: false, resolvedLicense: { licenseId: 'MIT', name: 'MIT License' }, license: null, sha256: null, lastInheritedRiskScore: 5, project: { uuid: 'p1' } });
  const components = { p1: [comp('c1', 'lodash', '4.17.20', 'pkg:npm/lodash@4.17.20'), comp('c2', 'express', '4.18.0', 'pkg:npm/express@4.18.0')], p2: [] };
  const finding = (c, v, vulnId, severity, score) => ({ component: { uuid: c.uuid, name: c.name, version: c.version, purl: c.purl, project: 'p1' }, vulnerability: { uuid: v, vulnId, source: 'NVD', severity, cvssV3BaseScore: score, epssScore: 0.02, cwes: [{ cweId: 1321, name: 'Prototype Pollution' }] }, analysis: { state: 'NOT_SET', isSuppressed: false }, attribution: { analyzerIdentity: 'INTERNAL_ANALYZER', attributedOn: ms }, matrix: `p1:${c.uuid}:${v}` });
  const findings = { p1: [finding(components.p1[0], 'v1', 'CVE-2021-23337', 'HIGH', 7.2), finding(components.p1[1], 'v2', 'CVE-2024-29041', 'MEDIUM', 6.1)], p2: [] };
  const violations = [{ uuid: 'pv1', type: 'LICENSE', timestamp: ms, project: { uuid: 'p1', name: 'shop' }, component: { uuid: 'c1', name: 'lodash' }, policyCondition: { uuid: 'pc1', subject: 'LICENSE_GROUP', operator: 'IS', value: 'copyleft', policy: { uuid: 'po1', name: 'No copyleft', violationState: 'WARN' } }, analysis: { analysisState: 'NOT_SET', isSuppressed: false } }];
  const policies = [{ uuid: 'po1', name: 'No copyleft', operator: 'ANY', violationState: 'WARN', includeChildren: false, onlyLatestProjectVersion: false, policyConditions: [{ uuid: 'pc1', subject: 'LICENSE_GROUP', operator: 'IS', value: 'copyleft' }], projects: [], tags: [] }];
  const page = (req, all) => {
    const size = Number(req.query.get('pageSize') || 100);
    const n = Number(req.query.get('pageNumber') || 1);
    return { headers: { 'x-total-count': String(all.length) }, json: all.slice((n - 1) * size, n * size) };
  };
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, text: 'Unauthorized' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    if (req.path === '/api/v1/project') return page(req, projects);
    if (req.path === '/api/v1/violation') return page(req, violations);
    if (req.path === '/api/v1/policy') return page(req, policies);
    let m = req.path.match(/^\/api\/v1\/component\/project\/(\w+)$/);
    if (m && components[m[1]]) return page(req, components[m[1]]);
    m = req.path.match(/^\/api\/v1\/finding\/project\/(\w+)$/);
    if (m && findings[m[1]]) return req.query.get('suppressed') === 'true' ? { json: findings[m[1]] } : { status: 400, text: 'suppressed' };
    return { status: 404, text: 'Not Found' };
  };
  const advance = () => {
    const c = comp('c3', 'minimist', '1.2.5', 'pkg:npm/minimist@1.2.5');
    components.p1.push(c);
    findings.p1.push(finding(c, 'v3', 'CVE-2021-44906', 'CRITICAL', 9.8));
    findings.p1[0].analysis = { state: 'NOT_AFFECTED', isSuppressed: true };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createDependencyTrackApi, ORIGIN };
