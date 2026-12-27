'use strict';
// Recorded Codacy API v3 for the tests, written by hand in the shape of
// Codacy's API reference (api.codacy.com/api/api-docs); NOT captured from a
// real account. Every record in it is made up.
//
// api-token header. Lists answer { data, pagination: { cursor, limit, total } },
// paged with cursor and limit; the cursor is left out on the last page. Issue
// search is a POST with a JSON filter body.

const ORIGIN = 'https://app.codacy.com';
const TOKEN = 'codacyRecordedToken01';

const createCodacyApi = () => {
  let calls = 0;
  const repo = (id, name, updated) => ({ repositoryId: id, provider: 'gh', owner: 'acme', name, fullPath: `acme/${name}`, visibility: 'Private', remoteIdentifier: String(9000 + id), lastUpdated: updated, permission: 'admin', problems: [], languages: ['TypeScript'], defaultBranch: { id: id * 10, name: 'main', isDefault: true, isEnabled: true }, addedState: 'Following', codingStandardName: 'Acme standard', gatePolicyName: 'Codacy Gate Policy' });
  const repos = [repo(1, 'web', '2026-12-20T10:00:00Z'), repo(2, 'api', '2026-12-20T11:00:00Z'), repo(3, 'infra', '2026-12-19T09:00:00Z')];
  const analysis = repos.map((r, i) => ({ repository: r, lastAnalysedCommit: { sha: `sha${i}`, startedAnalysis: '2026-12-20T10:00:00Z', endedAnalysis: '2026-12-20T10:05:00Z' }, grade: 90 - i * 10, gradeLetter: ['A', 'B', 'C'][i], issuesPercentage: 5 + i, issuesCount: 10 * (i + 1), complexFilesPercentage: 3, complexFilesCount: 2, duplicationPercentage: 1, loc: 12000, coverage: { coveragePercentageWithDecimals: 81.5 - i, filesUncovered: 4 }, goals: { maxIssuePercentage: 10 } }));
  const issue = (n) => ({ issueId: `iss-${n}`, resultDataId: 500 + n, filePath: 'src/app.ts', fileId: 77, patternInfo: { id: 'ESLint8_no-unused-vars', category: 'UnusedCode', subCategory: null, severityLevel: n === 1 ? 'Warning' : 'Info', level: 'Warning' }, toolInfo: { uuid: 'f8b29663', name: 'ESLint' }, lineNumber: 10 * n, message: 'x is defined but never used', language: 'TypeScript', lineText: 'const x = 1;', falsePositiveProbability: 0.1, commitInfo: { sha: 'sha0', commiter: 'dev@example.com', commiterName: 'Dev', timestamp: '2026-12-20T09:00:00Z' } });
  const issues = { web: [issue(1), issue(2), issue(3)], api: [issue(4)], infra: [] };
  const prs = { web: [{ pullRequest: { id: 31, number: 12, updated: '2026-12-21T10:00:00Z', status: 'open', title: 'Add login', owner: { name: 'Dev', username: 'dev' }, headCommitSha: 'abc', originBranch: 'login', targetBranch: 'main' }, isUpToStandards: true, isAnalysing: false, newIssues: 1, fixedIssues: 2, deltaComplexity: 0, deltaClonesCount: 0, coverage: { deltaCoverage: 0.5 } }], api: [], infra: [] };
  const orgs = [{ identifier: 101, remoteIdentifier: '424242', name: 'acme', avatar: 'https://example.com/a.png', created: '2026-01-01T00:00:00Z', provider: 'gh', joinMode: 'auto', type: 'Organization', joinStatus: 'member' }];
  const people = [{ name: 'Dev', email: 'dev@example.com', userId: 7, lastLogin: '2026-12-20T08:00:00Z', lastAnalysis: '2026-12-20T10:05:00Z' }];
  const paged = (req, list) => {
    const limit = Math.min(Number(req.query.get('limit') || 100), 2);
    const start = Number(req.query.get('cursor') || 0);
    const pagination = { limit, total: list.length };
    if (start + limit < list.length) pagination.cursor = String(start + limit);
    return { json: { data: list.slice(start, start + limit), pagination } };
  };
  const handler = (req) => {
    if (req.headers['api-token'] !== TOKEN) return { status: 401, json: { message: 'Unauthorized', error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const p = req.path.replace(/^\/api\/v3/, '');
    if (p === '/user') return { json: { data: { id: 7, name: 'Dev', mainEmail: 'dev@example.com' } } };
    if (p === '/user/organizations/gh') return paged(req, orgs);
    if (p === '/organizations/gh/acme/repositories') return paged(req, repos);
    if (p === '/organizations/gh/acme/people') return paged(req, people);
    if (p === '/analysis/organizations/gh/acme/repositories') return paged(req, analysis);
    let m = p.match(/^\/analysis\/organizations\/gh\/acme\/repositories\/([^/]+)\/issues\/search$/);
    if (m) return req.method === 'POST' && req.body && typeof req.body === 'object' ? paged(req, issues[m[1]] || []) : { status: 405, json: { message: 'POST with a JSON body' } };
    m = p.match(/^\/analysis\/organizations\/gh\/acme\/repositories\/([^/]+)\/pull-requests$/);
    if (m) return paged(req, prs[m[1]] || []);
    return { status: 404, json: { message: 'Not found' } };
  };
  const advance = () => { issues.api.push(issue(5)); prs.api.push({ pullRequest: { id: 32, number: 4, updated: '2026-12-22T10:00:00Z', status: 'merged', title: 'Fix', owner: { username: 'dev' } }, isUpToStandards: false, isAnalysing: false, newIssues: 3, fixedIssues: 0, deltaComplexity: 2, deltaClonesCount: 1, coverage: {} }); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createCodacyApi, ORIGIN };
