'use strict';
// Recorded npm registry and download counts API for the tests, written by
// hand in the shape of their documentation (github.com/npm/registry, docs
// for the package document and download counts); NOT captured from the real
// API. Every package, version and count in it is made up.
//
// No key. registry.npmjs.org/<name> (a scoped name with its / as %2F)
// answers the package document; an unknown one is HTTP 404 { error: "Not
// found" }. api.npmjs.org/downloads/range/<start>:<end>/<name> answers
// { start, end, package, downloads: [{ downloads, day }] }.

const REGISTRY = 'https://registry.npmjs.org';
const DOWNLOADS = 'https://api.npmjs.org';

const doc = (name, extra) => {
  const vs = ['1.0.0', '1.1.0', ...extra];
  return {
    _id: name, name, description: `The ${name} package`, 'dist-tags': { latest: vs[vs.length - 1] },
    versions: Object.fromEntries(vs.map((v, i) => [v, { name, version: v, license: i ? 'MIT' : { type: 'MIT' }, engines: { node: '>=18' }, dependencies: i ? { 'left-pad': '^1.3.0' } : {}, deprecated: i ? undefined : 'Use 1.1.0', dist: { tarball: `${REGISTRY}/${name}/-/${name.split('/').pop()}-${v}.tgz`, integrity: `sha512-${v}`, fileCount: 10 + i, unpackedSize: 20480 + i } }])),
    time: { created: '2024-01-02T03:04:05.000Z', modified: '2026-12-20T10:00:00.000Z', ...Object.fromEntries(vs.map((v, i) => [v, `2025-0${i + 1}-01T00:00:00.000Z`])) },
    maintainers: [{ name: 'alice', email: 'alice@example.com' }], license: 'MIT', homepage: `https://example.com/${name}`, repository: { type: 'git', url: `git+https://example.com/${name}.git` }, keywords: ['demo'],
  };
};

const createNpmApi = () => {
  let last = '2026-12-23';
  let extra = [];
  let calls = 0;
  const names = { left: 'left-pad', scoped: '@demo/util' };
  const registry = (req) => {
    calls += 1;
    if (calls === 3) return { status: 429, json: { error: 'Too many requests' } };
    const name = decodeURIComponent(req.path.slice(1));
    if (!Object.values(names).includes(name) || req.path.includes('/', 1)) return { status: 404, json: { error: 'Not found' } };
    return { json: doc(name, name === 'left-pad' ? extra : []) };
  };
  const downloads = (req) => {
    const m = /^\/downloads\/range\/(\d{4}-\d{2}-\d{2}):(\d{4}-\d{2}-\d{2})\/(.+)$/.exec(req.path);
    if (!m) return { status: 400, json: { error: 'Invalid date range' } };
    if (!Object.values(names).includes(m[3])) return { status: 404, json: { error: `package ${m[3]} not found` } };
    const out = [];
    for (let t = Date.parse(`${m[1]}T00:00:00Z`); t <= Date.parse(`${m[2]}T00:00:00Z`); t += 86400000) {
      const day = new Date(t).toISOString().slice(0, 10);
      if (day >= '2026-12-18' && day <= last) out.push({ downloads: 1000 + Number(day.slice(8)), day });
    }
    return { json: { start: m[1], end: m[2], package: m[3], downloads: out } };
  };
  return { registry, downloads, advance: () => { last = '2026-12-26'; extra = ['2.0.0']; } };
};

module.exports = { createNpmApi, REGISTRY, DOWNLOADS };
