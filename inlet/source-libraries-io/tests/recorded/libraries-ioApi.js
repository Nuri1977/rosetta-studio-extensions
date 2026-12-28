'use strict';
// Recorded Libraries.io answers for the tests, written by hand in the shape
// of the Libraries.io API documentation (libraries.io/api); NOT captured from
// the real service. Every package in it is made up.
//
// /api/{platform}/{name} is one project with its versions;
// /api/{platform}/{name}/{version}/dependencies is the project with
// dependencies_for_version and dependencies; /api/search?q= is a list of
// projects, page and per_page (at most 100). The key goes in the api_key
// query parameter; a wrong one is a 403 { error }.

const ORIGIN = 'https://libraries.io';
const KEY = '0123456789abcdef0123456789abcdef';

const createLibrariesIoApi = () => {
  let versions = 12;
  const project = (platform, name, i) => ({ name, platform, description: `Sample package ${name}`, homepage: `https://example.org/${i}`, repository_url: `https://github.com/example/${i}`, language: platform === 'NPM' ? 'JavaScript' : 'Python', licenses: 'MIT', normalized_licenses: ['MIT'], latest_release_number: `1.${versions - 1}.0`, latest_release_published_at: '2026-12-01T10:00:00.000Z', latest_stable_release_number: `1.${versions - 1}.0`, latest_stable_release_published_at: '2026-12-01T10:00:00.000Z', stars: 1000 + i, forks: 10 + i, rank: 20, dependents_count: 5, dependent_repos_count: 50, contributions_count: 30, status: null, keywords: ['sample'], package_manager_url: `https://registry.example.org/${name}` });
  const KNOWN = { 'npm/react': ['NPM', 'react'], 'pypi/requests': ['Pypi', 'requests'], 'npm/@babel/core': ['NPM', '@babel/core'] };
  const handler = (req) => {
    if (req.query.get('api_key') !== KEY) return { status: 403, json: { error: 'Error 403, you must include a valid api_key' } };
    if (req.path === '/api/search') {
      const page = Number(req.query.get('page') || 1); const size = Math.min(Number(req.query.get('per_page') || 30), 100);
      const all = Array.from({ length: 640 }, (_, k) => project('Pypi', `sample-dataframe-${k}`, k));
      return { json: all.slice((page - 1) * size, page * size) };
    }
    const parts = req.path.replace(/^\/api\//, '').split('/');
    const deps = parts.length === 4 && parts[3] === 'dependencies';
    const key = `${parts[0]}/${decodeURIComponent(parts[1])}`;
    const known = KNOWN[key];
    if (!known || (parts.length !== 2 && !deps)) return { status: 404, json: { error: 'Error 404, project or version not found' } };
    const i = Object.keys(KNOWN).indexOf(key);
    const p = project(known[0], known[1], i);
    if (!deps) return { json: { ...p, versions: Array.from({ length: versions }, (_, k) => ({ number: `1.${k}.0`, published_at: new Date(Date.UTC(2025, 0, 1 + 20 * k)).toISOString(), spdx_expression: 'MIT', original_license: 'MIT', researched_at: null, repository_sources: [p.platform] })) } };
    return { json: { ...p, dependencies_for_version: `1.${versions - 1}.0`, dependencies: Array.from({ length: 3 + i }, (_, k) => ({ project_name: `sample-dep-${k}`, name: `sample-dep-${k}`, platform: p.platform, requirements: `^${k}.0.0`, latest_stable: `${k}.4.0`, latest: `${k}.4.0`, deprecated: false, outdated: k === 1, filepath: 'package.json', kind: k % 2 ? 'Development' : 'runtime', normalized_licenses: ['MIT'] })) } };
  };
  const advance = () => { versions += 1; };
  return { handler, advance };
};

module.exports = { createLibrariesIoApi, ORIGIN, KEY };
