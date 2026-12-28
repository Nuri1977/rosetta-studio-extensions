'use strict';
// Recorded Read the Docs answers for the tests, written by hand in the shape
// of the Read the Docs API v3 documentation (docs.readthedocs.io, API v3);
// NOT captured from the real service. Every project in it is made up.
//
// Lists are { count, next, previous, results: [...] }, limit at most 100;
// next is a full link. The token goes in "Authorization: Token <token>"; a
// wrong one is a 401 { detail }. Builds come newest first.

const ORIGIN = 'https://readthedocs.org';
const TOKEN = 'a'.repeat(20) + '0123456789bcdefghijk';
const DAY = 86400000;

const createReadTheDocsApi = (today) => {
  const P = 105;
  const extra = []; // new builds of project 1
  const project = (i) => ({ id: i, name: `Sample Docs ${i}`, slug: `sample-docs-${i}`, created: '2024-03-01T10:00:00.000000Z', modified: '2026-11-01T10:00:00.000000Z', language: { code: 'en', name: 'English' }, programming_language: { code: 'py', name: 'Python' }, repository: { url: `https://github.com/example/docs-${i}`, type: 'git' }, default_version: 'latest', default_branch: 'main', homepage: null, users: [{ username: 'sample-maintainer' }], versioning_scheme: 'multiple_versions_with_translations', external_builds_enabled: i % 2 === 0, tags: ['sample'], urls: { documentation: `https://sample-docs-${i}.readthedocs.io/en/latest/`, home: `https://app.readthedocs.org/projects/sample-docs-${i}/` } });
  const version = (p, k) => ({ id: p * 10 + k, slug: k ? 'stable' : 'latest', verbose_name: k ? 'stable' : 'latest', identifier: k ? 'v1.2.0' : 'main', ref: k ? 'v1.2.0' : null, built: true, active: true, hidden: false, type: k ? 'tag' : 'branch', downloads: { pdf: null }, urls: { documentation: `https://sample-docs-${p}.readthedocs.io/en/${k ? 'stable' : 'latest'}/` } });
  const build = (p, k) => ({ id: p * 100 + k, version: 'latest', project: `sample-docs-${p}`, created: new Date(today - (10 - k) * DAY).toISOString(), finished: new Date(today - (10 - k) * DAY + 90000).toISOString(), duration: 90, state: { code: 'finished', name: 'Finished' }, success: k !== 2, error: k === 2 ? 'Sample build error' : '', commit: `abc${p}${k}`, urls: { commit: `https://github.com/example/docs-${p}/commit/abc${p}${k}` } });
  const list = (req, items) => {
    const limit = Math.min(Number(req.query.get('limit') || 10), 100); const offset = Number(req.query.get('offset') || 0);
    const next = offset + limit < items.length ? `${ORIGIN}${req.path}?limit=${limit}&offset=${offset + limit}` : null;
    return { json: { count: items.length, next, previous: null, results: items.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    if (req.path === '/api/v3/projects/') return list(req, Array.from({ length: P }, (_, k) => project(k + 1)));
    const m = /^\/api\/v3\/projects\/sample-docs-(\d+)\/(versions|builds)\/$/.exec(req.path);
    if (!m || Number(m[1]) > P) return { status: 404, json: { detail: 'Not found.' } };
    const p = Number(m[1]);
    if (m[2] === 'versions') return list(req, [version(p, 0), version(p, 1)]);
    const builds = [...(p === 1 ? extra : []), build(p, 3), build(p, 2), build(p, 1)];
    return list(req, builds);
  };
  const advance = () => { extra.unshift({ ...build(1, 9), id: 199, created: new Date(today - DAY / 2).toISOString() }); };
  return { handler, advance };
};

module.exports = { createReadTheDocsApi, ORIGIN, TOKEN };
