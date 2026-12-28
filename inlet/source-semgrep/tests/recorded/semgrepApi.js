'use strict';
// Recorded Semgrep Web API (v1) for the tests, written by hand in the shape of
// Semgrep's API reference (semgrep.dev/docs, API reference); NOT captured from
// a real organization. Every name in it is made up.
//
// Bearer API token on semgrep.dev/api/v1. Projects and findings take page
// (from 0) and page_size; findings take issue_type (sast or sca) and since
// (epoch seconds, on relevant_since). Answers { deployments | projects |
// findings: [...] }; a short page is the last. Errors are { error }; one 429.

const ORIGIN = 'https://semgrep.dev';
const KEY = 'sg_recorded_token';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);

const createSemgrepApi = () => {
  let calls = 0;
  const projects = [1, 2, 3].map((k) => ({ id: k, name: `acme/repo-${k}`, url: `https://github.com/acme/repo-${k}`, tags: ['prod'], primary_branch: 'main', created_at: iso(T0), latest_scan_at: iso(T0 + k * 1000) }));
  const findings = [];
  const add = (k, type) => findings.push({ type, id: (type === 'sca' ? 90000 : 10000) + k, ref: 'main', syntactic_id: `s${k}`, match_based_id: `m${k}`, state: 'unresolved', status: k % 5 ? 'open' : 'fixed', triage_state: 'untriaged', triage_reason: null, severity: ['low', 'medium', 'high', 'critical'][k % 4], confidence: 'high', categories: ['security'], repository: { name: `acme/repo-${(k % 3) + 1}`, url: `https://github.com/acme/repo-${(k % 3) + 1}` }, rule: { name: type === 'sca' ? 'ssc-cve' : 'python.lang.security.eval', message: 'Avoid eval' }, location: { file_path: `src/f${k}.py`, line: 10 + k, column: 1 }, line_of_code_url: `https://github.com/acme/repo-1/blob/main/src/f${k}.py#L${10 + k}`, first_seen_scan_id: 7, created_at: iso(T0 + k * 60000), relevant_since: iso(T0 + k * 60000), state_updated_at: null, triaged_at: null, external_ticket: null, ...(type === 'sca' ? { reachability: k % 2 ? 'reachable' : 'unreachable', vulnerability_identifier: `CVE-2025-${1000 + k}`, is_malicious: false, found_dependency: { package: 'lodash', version: '4.17.20' }, fix_recommendations: [{ version: '4.17.21' }] } : {}) });
  for (let k = 0; k < 2150; k += 1) add(k, 'sast');
  for (let k = 0; k < 40; k += 1) add(k, 'sca');
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: 'Invalid API token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const q = req.query;
    const page = (rows) => { const size = Number(q.get('page_size') || 100); const n = Number(q.get('page') || 0); return rows.slice(n * size, (n + 1) * size); };
    if (req.path === '/api/v1/deployments') return { json: { deployments: [{ id: 1, slug: 'acme', name: 'Acme', findings: { url: `${ORIGIN}/api/v1/deployments/acme/findings` } }] } };
    if (req.path === '/api/v1/deployments/acme/projects') return { json: { projects: page(projects) } };
    if (req.path === '/api/v1/deployments/acme/findings') {
      const since = Number(q.get('since') || 0) * 1000;
      const rows = findings.filter((f) => f.type === (q.get('issue_type') || 'sast') && Date.parse(f.relevant_since) >= since).map(({ type, ...f }) => f);
      return { json: { findings: page(rows) } };
    }
    return { status: 404, json: { error: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { add(2150, 'sast'); add(40, 'sca'); } };
};

module.exports = { createSemgrepApi, ORIGIN };
