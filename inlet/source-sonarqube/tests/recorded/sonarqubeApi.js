'use strict';
// Recorded SonarQube Web API for the tests, written by hand in the shape of
// SonarQube's Web API documentation (next.sonarqube.com/sonarqube/web_api);
// NOT captured from a real server. Every project, issue and user is made up.
//
// Bearer user token on /api/…. Searches page with p and ps and answer
// { paging: { pageIndex, pageSize, total }, <list> }.

const ORIGIN = 'https://sonar.example.com';
const KEY = 'squ_recorded_token';

const createSonarqubeApi = () => {
  let calls = 0;
  const issue = (k, project) => ({ key: `AX${project}-${String(k).padStart(4, '0')}`, rule: k % 2 ? 'java:S1481' : 'java:S106', severity: k % 7 === 0 ? 'CRITICAL' : 'MINOR', type: 'CODE_SMELL', component: `${project}:src/Main${k % 5}.java`, project, line: k, status: 'OPEN', issueStatus: 'OPEN', message: `Remove this unused variable ${k}.`, effort: '5min', author: 'ana@example.com', assignee: k === 1 ? 'ana' : undefined, cleanCodeAttribute: 'CLEAR', impacts: [{ softwareQuality: 'MAINTAINABILITY', severity: 'LOW' }], tags: k === 1 ? ['unused'] : [], creationDate: `2026-11-${String((k % 28) + 1).padStart(2, '0')}T10:00:00+0100`, updateDate: '2026-12-01T10:00:00+0100' });
  const projects = [{ key: 'acme-api', name: 'Acme API', qualifier: 'TRK', project: 'acme-api', visibility: 'private' }, { key: 'acme-web', name: 'Acme Web', qualifier: 'TRK', project: 'acme-web', visibility: 'public' }];
  const issues = { 'acme-api': Array.from({ length: 520 }, (_, i) => issue(i + 1, 'acme-api')), 'acme-web': Array.from({ length: 3 }, (_, i) => issue(i + 1, 'acme-web')) };
  const users = [{ login: 'admin', name: 'Administrator', active: true, local: true, groups: ['sonar-administrators'], lastConnectionDate: '2026-12-20T09:00:00+0100' }, { login: 'ana', name: 'Ana Lee', email: 'ana@example.com', active: true, local: false, externalIdentity: 'ana', externalProvider: 'github', groups: ['sonar-users'] }, { login: 'ben', name: 'Ben Ray', active: false, local: true, groups: [] }];
  const page = (req, rows, field) => {
    const p = Number(req.query.get('p') || 1);
    const ps = Number(req.query.get('ps') || 100);
    return { json: { paging: { pageIndex: p, pageSize: ps, total: rows.length }, [field]: rows.slice((p - 1) * ps, p * ps) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, text: '' };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { errors: [{ msg: 'Server is busy' }] } };
    const q = (k) => req.query.get(k);
    if (req.path === '/api/components/search' && q('qualifiers') === 'TRK') return page(req, projects, 'components');
    if (req.path === '/api/issues/search') return page(req, issues[q('components')] || [], 'issues');
    if (req.path === '/api/users/search') return page(req, users, 'users');
    if (req.path === '/api/measures/component' && issues[q('component')]) {
      return { json: { component: { key: q('component'), qualifier: 'TRK', measures: q('metricKeys').split(',').slice(0, 3).map((metric, i) => ({ metric, value: String(issues[q('component')].length * (i + 1)), bestValue: false })) } } };
    }
    if (req.path === '/api/qualitygates/project_status' && issues[q('projectKey')]) {
      return { json: { projectStatus: { status: q('projectKey') === 'acme-api' ? 'ERROR' : 'OK', caycStatus: 'compliant', ignoredConditions: false, conditions: [{ status: 'OK', metricKey: 'new_coverage', comparator: 'LT', errorThreshold: '80', actualValue: '84.2' }], period: { mode: 'PREVIOUS_VERSION', date: '2026-11-01T10:00:00+0100' } } } };
    }
    return { status: 404, json: { errors: [{ msg: 'Unknown url' }] } };
  };
  const advance = () => { issues['acme-web'].push(issue(4, 'acme-web')); issues['acme-api'][0].status = 'CLOSED'; issues['acme-api'][0].resolution = 'FIXED'; };
  return { handler, key: KEY, advance };
};

module.exports = { createSonarqubeApi, ORIGIN };
