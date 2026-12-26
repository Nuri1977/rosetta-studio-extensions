'use strict';
// Recorded SonarCloud Web API for the tests, written by hand in the shape of
// SonarCloud's Web API documentation (sonarcloud.io/web_api); NOT captured from
// a real organization. Every name and number in it is made up.
//
// Token (Authorization: Bearer <token>) on https://sonarcloud.io/api. Lists take
// p and ps and answer { paging: { pageIndex, pageSize, total }, <list> }; the
// quality gate list is one answer. Errors are { errors: [{ msg }] }; one 429.

const ORIGIN = 'https://sonarcloud.io';
const TOKEN = 'recorded_sonarcloud_token';
const ORG = 'acme';

const createSonarCloudApi = () => {
  let calls = 0;
  const projects = [
    { organization: ORG, key: 'acme_web', name: 'Web', qualifier: 'TRK', visibility: 'private', lastAnalysisDate: '2026-01-05T10:00:00+0000', revision: '7a1b2c3' },
    { organization: ORG, key: 'acme_api', name: 'API', qualifier: 'TRK', visibility: 'public' },
  ];
  const issues = [];
  const add = (k) => issues.push({ key: `AX${String(k).padStart(6, '0')}`, organization: ORG, project: k % 2 ? 'acme_api' : 'acme_web', component: `acme_web:src/f${k}.js`, rule: 'javascript:S1481', type: k % 3 ? 'CODE_SMELL' : 'BUG', severity: 'MINOR', status: 'OPEN', message: 'Remove this unused variable.', line: k + 1, effort: '5min', debt: '5min', author: 'dev@example.com', tags: ['unused'], cleanCodeAttribute: 'CLEAR', impacts: [{ softwareQuality: 'MAINTAINABILITY', severity: 'LOW' }], creationDate: '2026-01-06T10:00:00+0000', updateDate: '2026-01-06T10:00:00+0000' });
  for (let k = 0; k < 215; k += 1) add(k);
  const page = (list, name, req) => {
    const ps = Number(req.query.get('ps') || 100);
    const p = Number(req.query.get('p') || 1);
    return { json: { paging: { pageIndex: p, pageSize: ps, total: list.length }, [name]: list.slice((p - 1) * ps, p * ps) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ msg: 'Authentication is required' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ msg: 'Too many requests' }] } };
    const org = req.query.get('organization');
    if (org !== ORG) return { status: 404, json: { errors: [{ msg: `No organization for key '${org}'` }] } };
    if (req.path === '/api/projects/search') return page(projects, 'components', req);
    if (req.path === '/api/issues/search') return page(issues, 'issues', req);
    if (req.path === '/api/qualitygates/list') return { json: { qualitygates: [{ id: '9', name: 'Sonar way', isDefault: true, isBuiltIn: true }, { id: '41', name: 'Strict', isDefault: false, isBuiltIn: false }], default: '9' } };
    return { status: 404, json: { errors: [{ msg: 'Unknown url' }] } };
  };
  return { token: TOKEN, org: ORG, handler, advance: () => add(215) };
};

module.exports = { createSonarCloudApi, ORIGIN };
