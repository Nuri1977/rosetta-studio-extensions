'use strict';
// Recorded Sonatype Nexus Repository REST API (v1) for the tests, written by
// hand in the shape of the Nexus REST API reference; NOT captured from a real
// server. Every name and address in it is made up.
//
// Basic auth. Components, assets and tasks page with an opaque
// continuationToken ({ items, continuationToken }); repositories, blob stores
// and users are bare arrays. A 401 has an empty body; one 429.

const ORIGIN = 'https://nexus.example.com';
const USER = 'reader';
const PASS = 'p@ss word';

const createNexusApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 10, 1);
  const iso = (t) => new Date(t).toISOString().replace('Z', '+00:00');
  const repos = [
    { name: 'maven-releases', format: 'maven2', type: 'hosted', url: `${ORIGIN}/repository/maven-releases`, attributes: {} },
    { name: 'npm-proxy', format: 'npm', type: 'proxy', url: `${ORIGIN}/repository/npm-proxy`, attributes: { proxy: { remoteUrl: 'https://registry.npmjs.org' } } },
    { name: 'maven-public', format: 'maven2', type: 'group', url: `${ORIGIN}/repository/maven-public`, attributes: {} },
  ];
  const asset = (repo, k) => ({ id: `${repo}-a${k}`, path: `com/acme/app/1.${k}/app-1.${k}.jar`, downloadUrl: `${ORIGIN}/repository/${repo}/com/acme/app/1.${k}/app-1.${k}.jar`, repository: repo, format: 'maven2', checksum: { sha1: `s1${k}`, sha256: `s256${k}`, md5: 'x' }, contentType: 'application/java-archive', lastModified: iso(T0 + k * 60000), lastDownloaded: k % 2 ? null : iso(T0 + k * 120000), uploader: 'ci', uploaderIp: '10.0.0.5', fileSize: 1000 + k, blobCreated: iso(T0 + k * 60000) });
  const component = (repo, k) => ({ id: `${repo}-c${k}`, repository: repo, format: repo === 'npm-proxy' ? 'npm' : 'maven2', group: 'com.acme', name: 'app', version: `1.${k}`, assets: [asset(repo, k)] });
  const comps = { 'maven-releases': Array.from({ length: 25 }, (_, k) => component('maven-releases', k + 1)), 'npm-proxy': [component('npm-proxy', 1)] };
  const blobs = [{ name: 'default', type: 'File', unavailable: false, blobCount: 52, totalSizeInBytes: 1048576, availableSpaceInBytes: 99999999, softQuota: null }];
  const users = [{ userId: 'admin', firstName: 'Administrator', lastName: 'User', emailAddress: 'admin@example.org', source: 'default', status: 'active', readOnly: false, roles: ['nx-admin'], externalRoles: [] }];
  const tasks = [{ id: 't-1', name: 'Compact blob store', type: 'blobstore.compact', message: null, currentState: 'WAITING', lastRunResult: 'OK', nextRun: iso(T0 + 86400000), lastRun: iso(T0) }];
  const page = (all, req) => { const n = Number(req.query.get('continuationToken') ? Buffer.from(req.query.get('continuationToken'), 'base64').toString() : 0); const items = all.slice(n, n + 10); return { json: { items, continuationToken: n + 10 < all.length ? Buffer.from(String(n + 10)).toString('base64') : null } }; };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASS}`).toString('base64')}`) return { status: 401, body: '' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, body: '' };
    const p = req.path.replace('/service/rest/v1', '');
    if (p === '/repositories') return { json: repos };
    const r = req.query.get('repository');
    if (p === '/components' && comps[r]) return page(comps[r], req);
    if (p === '/assets' && comps[r]) return page(comps[r].flatMap((c) => c.assets), req);
    if (p === '/blobstores') return { json: blobs };
    if (p === '/security/users') return { json: users };
    if (p === '/tasks') return page(tasks, req);
    return { status: 404, body: '' };
  };
  const advance = () => {
    comps['npm-proxy'].push(component('npm-proxy', 2));
    tasks[0] = { ...tasks[0], currentState: 'RUNNING' };
  };
  return { handler, user: USER, pass: PASS, advance };
};

module.exports = { createNexusApi, ORIGIN };
