'use strict';
// Recorded Jenkins remote access API for the tests, written by hand in the
// shape of the Jenkins documentation (Remote Access API, /api/json with
// ?tree=); NOT captured from a real server. Every name in it is made up.
//
// Basic auth (user name and API token). Lists come whole; a job's page keeps
// its recent builds. Times in milliseconds. Errors are HTML pages; one 429.

const ORIGIN = 'https://jenkins.example.com';
const USER = 'ci-reader';
const TOKEN = 'jenkins_recorded';
const MIN = 60 * 1000;

const createJenkinsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 3 * 24 * 60 * MIN;
  const ok = `Basic ${Buffer.from(`${USER}:${TOKEN}`).toString('base64')}`;
  const build = (job, n, result) => ({ _class: 'hudson.model.FreeStyleBuild', id: String(n), number: n, url: `${ORIGIN}/jenkins/job/${job}/${n}/`, displayName: `#${n}`, result, building: result === null, duration: result === null ? 0 : 61000 + n, estimatedDuration: 60000, timestamp: T0 + n * MIN, queueId: 100 + n, builtOn: n % 2 ? 'agent-1' : '' });
  const builds = {
    'web app': [3, 2, 1].map((n) => build('web%20app', n, n === 2 ? 'FAILURE' : 'SUCCESS')),
    api: [2, 1].map((n) => build('api', n, 'SUCCESS')),
  };
  const job = (name) => ({ _class: 'hudson.model.FreeStyleProject', name, fullName: name, url: `${ORIGIN}/jenkins/job/${encodeURIComponent(name)}/`, color: 'blue', buildable: true, description: '', lastBuild: { _class: 'x', number: builds[name][0].number }, lastSuccessfulBuild: { number: builds[name].find((b) => b.result === 'SUCCESS').number }, lastFailedBuild: builds[name].some((b) => b.result === 'FAILURE') ? { number: 2 } : null });
  const folder = { _class: 'com.cloudbees.hudson.plugins.folder.Folder', name: 'tools', fullName: 'tools', url: `${ORIGIN}/jenkins/job/tools/`, description: 'Shared jobs' };
  const views = [{ _class: 'hudson.model.AllView', name: 'all', url: `${ORIGIN}/jenkins/`, description: null }, { _class: 'hudson.model.ListView', name: 'Web', url: `${ORIGIN}/jenkins/view/Web/`, description: 'Web jobs' }];
  const computer = [
    { _class: 'hudson.model.Hudson$MasterComputer', displayName: 'Built-In Node', description: 'the Jenkins controller', idle: true, offline: false, temporarilyOffline: false, offlineCauseReason: '', numExecutors: 2, jnlpAgent: false, assignedLabels: [{ name: 'built-in' }] },
    { _class: 'hudson.slaves.SlaveComputer', displayName: 'agent-1', description: 'Linux agent', idle: false, offline: false, temporarilyOffline: false, offlineCauseReason: '', numExecutors: 4, jnlpAgent: true, assignedLabels: [{ name: 'agent-1' }, { name: 'linux' }] },
  ];
  let items = [{ _class: 'hudson.model.Queue$BuildableItem', id: 501, inQueueSince: T0 + 90 * MIN, why: 'Waiting for next available executor', blocked: false, buildable: true, stuck: false, task: { _class: 'x', name: 'api', url: `${ORIGIN}/jenkins/job/api/` } }];
  const page = (status, text) => ({ status, headers: { 'content-type': 'text/html' }, text: `<html><body><h1>${text}</h1></body></html>` });
  const handler = (req) => {
    if (req.headers.authorization !== ok) return page(401, 'Unauthorized');
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too Many Requests' };
    const tree = req.query.get('tree') || '';
    const p = req.path.replace(/^\/jenkins/, '');
    if (p === '/api/json' && tree.startsWith('views[')) return { json: { _class: 'hudson.model.Hudson', views } };
    if (p === '/api/json') return { json: { _class: 'hudson.model.Hudson', mode: 'NORMAL', nodeName: '', jobs: [job('web app'), job('api'), folder] } };
    if (p === '/computer/api/json') return { json: { _class: 'hudson.model.ComputerSet', busyExecutors: 1, computer } };
    if (p === '/queue/api/json') return { json: { _class: 'hudson.model.Queue', items } };
    const m = p.match(/^\/job\/([^/]+)\/api\/json$/);
    const name = m && decodeURIComponent(m[1]);
    if (name && builds[name] && tree.startsWith('builds[')) return { json: { _class: 'hudson.model.FreeStyleProject', builds: builds[name] } };
    return page(404, 'Not Found');
  };
  const advance = () => {
    builds.api.unshift(build('api', 3, null));
    items = [];
  };
  return { handler, user: USER, token: TOKEN, advance };
};

module.exports = { createJenkinsApi, ORIGIN };
