'use strict';
// Recorded JFrog Artifactory REST API for the tests, written by hand in the
// shape of the Artifactory REST API reference; NOT captured from a real
// instance. Every name and address in it is made up.
//
// Bearer access token. Lists are bare arrays or one object with a list; no
// paging. Times are ISO text. Errors are { errors: [{ status, message }] };
// one 429.

const ORIGIN = 'https://acme.jfrog.io';
const TOKEN = 'eyJ.recorded.token';

const createArtifactoryApi = () => {
  let calls = 0;
  const repos = [
    { key: 'libs-release-local', type: 'LOCAL', description: 'Releases', url: `${ORIGIN}/artifactory/libs-release-local`, packageType: 'Maven' },
    { key: 'npm-remote', type: 'REMOTE', url: 'https://registry.npmjs.org', packageType: 'Npm' },
    { key: 'docker', type: 'VIRTUAL', url: `${ORIGIN}/artifactory/docker`, packageType: 'Docker' },
  ];
  const storage = { binariesSummary: { binariesCount: '125', binariesSize: '3.27 GB' }, fileStoreSummary: { storageType: 'filesystem' }, repositoriesSummaryList: [
    { repoKey: 'libs-release-local', repoType: 'LOCAL', foldersCount: 10, filesCount: 120, usedSpace: '3.2 GB', usedSpaceInBytes: 3435973837, itemsCount: 130, packageType: 'Maven', percentage: '97.8%' },
    { repoKey: 'TOTAL', repoType: 'NA', foldersCount: 12, filesCount: 125, usedSpace: '3.27 GB', usedSpaceInBytes: 3511103488, itemsCount: 137 },
  ] };
  const runs = { 'app-ci': [{ uri: '/51', started: '2026-12-01T10:00:00.000+0000' }, { uri: '/52', started: '2026-12-02T10:00:00.000+0000' }], 'web ui': [{ uri: '/7', started: '2026-11-20T08:30:00.000+0000' }] };
  const builds = () => ({ builds: Object.keys(runs).map((name) => ({ uri: `/${name}`, lastStarted: runs[name].at(-1).started })), uri: `${ORIGIN}/artifactory/api/build` });
  const users = [{ name: 'admin', uri: `${ORIGIN}/artifactory/api/security/users/admin`, realm: 'internal' }, { name: 'jane', uri: `${ORIGIN}/artifactory/api/security/users/jane`, realm: 'saml' }];
  const groups = [{ name: 'readers', uri: `${ORIGIN}/artifactory/api/security/groups/readers` }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { errors: [{ status: 401, message: 'Bad credentials' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ status: 429, message: 'Too Many Requests' }] } };
    const p = req.path.replace('/artifactory/api', '');
    if (p === '/system/version') return { json: { version: '7.104.5', revision: '7104500900', addons: [] } };
    if (p === '/repositories') return { json: repos };
    if (p === '/storageinfo') return { json: storage };
    if (p === '/build') return { json: builds() };
    const m = /^\/build\/(.+)$/.exec(p);
    if (m && runs[decodeURIComponent(m[1])]) return { json: { buildsNumbers: runs[decodeURIComponent(m[1])], uri: `${ORIGIN}/artifactory/api/build/${m[1]}` } };
    if (p === '/security/users') return { json: users };
    if (p === '/security/groups') return { json: groups };
    return { status: 404, json: { errors: [{ status: 404, message: 'Not Found' }] } };
  };
  const advance = () => {
    runs['app-ci'].push({ uri: '/53', started: '2026-12-03T10:00:00.000+0000' });
    users.push({ name: 'ci', uri: `${ORIGIN}/artifactory/api/security/users/ci`, realm: 'internal' });
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createArtifactoryApi, ORIGIN };
