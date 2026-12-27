'use strict';
// Recorded Argo CD API for the tests, written by hand in the shape of the
// Argo CD API reference (/api/v1, swagger); NOT captured from a real server.
// Every name and address in it is made up.
//
// Bearer token. Lists come whole as { items: [...] } (null when empty);
// times are RFC 3339 text. Errors are { error, code, message }; one 429.

const ORIGIN = 'https://argocd.example.com';
const TOKEN = 'argocd_recorded';
const HOUR = 3600 * 1000;

const createArgoCdApi = () => {
  let calls = 0;
  const T0 = Date.now() - 10 * 24 * HOUR;
  const at = (h) => new Date(T0 + h * HOUR).toISOString().replace(/\.\d+Z$/, 'Z');
  const app = (k, name, health, history) => ({
    metadata: { name, namespace: 'argocd', uid: `uid-app-${k}`, creationTimestamp: at(k) },
    spec: { project: 'default', source: { repoURL: 'https://git.example.com/platform/deploy.git', path: `apps/${name}`, targetRevision: 'main' }, destination: { server: 'https://kubernetes.default.svc', namespace: name }, syncPolicy: k === 1 ? { automated: { prune: true, selfHeal: true } } : null },
    status: { sync: { status: health === 'Healthy' ? 'Synced' : 'OutOfSync', revision: 'a1b2c3d' }, health: { status: health }, operationState: { phase: 'Succeeded', finishedAt: at(k + 20) }, reconciledAt: at(k + 30), history },
  });
  const h = (id, rev, hr) => ({ id, revision: rev, deployedAt: at(hr), deployStartedAt: at(hr - 0.1), source: { repoURL: 'https://git.example.com/platform/deploy.git', targetRevision: 'main' }, initiatedBy: { username: 'admin' } });
  const apps = [app(1, 'web', 'Healthy', [h(0, 'aaa111', 5), h(1, 'bbb222', 12)]), app(2, 'worker', 'Degraded', [h(0, 'ccc333', 6)]), app(3, 'docs', 'Healthy', null)];
  const projects = [{ metadata: { name: 'default', namespace: 'argocd', uid: 'uid-proj-1', creationTimestamp: at(0) }, spec: { description: '', sourceRepos: ['*'], destinations: [{ server: '*', namespace: '*' }] } }];
  const clusters = [{ server: 'https://kubernetes.default.svc', name: 'in-cluster', config: { bearerToken: 'not-read', tlsClientConfig: { insecure: false } }, connectionState: { status: 'Successful', message: '', attemptedAt: at(40) }, serverVersion: '1.29', info: { connectionState: { status: 'Successful' }, serverVersion: '1.29', applicationsCount: 3 }, labels: null }];
  const repos = [{ repo: 'https://git.example.com/platform/deploy.git', type: 'git', name: 'deploy', password: 'not-read', connectionState: { status: 'Successful', message: '', attemptedAt: at(41) } }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'invalid session: token is malformed', code: 16, message: 'invalid session: token is malformed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'too many requests', code: 8, message: 'too many requests' } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/session/userinfo') return { json: { loggedIn: true, username: 'inlet', iss: 'argocd' } };
    if (p === '/applications') return { json: { metadata: { resourceVersion: '123' }, items: apps } };
    if (p === '/projects') return { json: { metadata: {}, items: projects } };
    if (p === '/clusters') return { json: { metadata: {}, items: clusters } };
    if (p === '/repositories') return { json: { metadata: {}, items: repos } };
    return { status: 404, json: { error: 'Not Found', code: 5, message: 'Not Found' } };
  };
  const advance = () => {
    apps[1].status.health.status = 'Healthy';
    apps[1].status.history.push(h(1, 'ddd444', 50));
  };
  return { handler, token: TOKEN, advance };
};

module.exports = { createArgoCdApi, ORIGIN };
