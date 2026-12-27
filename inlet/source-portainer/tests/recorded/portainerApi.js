'use strict';
// Recorded Portainer API for the tests, written by hand in the shape of the
// Portainer API reference (/api, swagger); NOT captured from a real server.
// Every name and address in it is made up.
//
// X-API-Key access token. Environments page with start and limit; the other
// lists come whole. Field names are PascalCase; times are Unix seconds.
// Docker calls are proxied under /api/endpoints/<id>/docker. Errors are
// { message, details }; one 429.

const ORIGIN = 'https://portainer.example.com:9443';
const KEY = 'ptr_recorded';

const createPortainerApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.now() / 1000) - 20 * 86400;
  const env = (id, name, type, status) => ({ Id: id, Name: name, Type: type, URL: type === 1 ? 'unix:///var/run/docker.sock' : `tcp://10.0.0.${id}:9001`, PublicURL: '', Status: status, GroupId: 1, TagIds: id === 1 ? [2] : [], TLSConfig: { TLSKey: 'not-read' }, Snapshots: type === 5 ? [] : [{ Time: T0 + id * 60, DockerVersion: '27.3.1', RunningContainerCount: id === 1 ? 2 : 1, StoppedContainerCount: id === 1 ? 1 : 0 }] });
  const envs = Array.from({ length: 101 }, (_, k) => env(k + 1, `env-${k + 1}`, k === 100 ? 5 : k < 2 ? (k === 0 ? 1 : 2) : 2, k < 2 || k === 100 ? 1 : 2));
  const ctr = (id, name, state) => ({ Id: id, Names: [`/${name}`], Image: `${name}:latest`, ImageID: `sha256:${id}`, State: state, Status: state === 'running' ? 'Up 2 days' : 'Exited (0) 1 hour ago', Created: T0, Labels: { 'com.docker.compose.project': 'web' }, Ports: [] });
  const containers = { 1: [ctr('c1', 'web', 'running'), ctr('c2', 'db', 'running'), ctr('c3', 'cron', 'exited')], 2: [ctr('c9', 'agent', 'running')] };
  const stacks = [{ Id: 1, Name: 'web', Type: 2, EndpointId: 1, Status: 1, EntryPoint: 'docker-compose.yml', GitConfig: { URL: 'https://git.example.com/ops/web.git', ReferenceName: 'refs/heads/main', Authentication: { Password: 'not-read' } }, Env: [{ name: 'SECRET', value: 'not-read' }], CreatedBy: 'admin', UpdatedBy: '', CreationDate: T0, UpdateDate: 0 }];
  const groups = [{ Id: 1, Name: 'Unassigned', Description: 'Unassigned environments', TagIds: [] }];
  const users = [{ Id: 1, Username: 'admin', Role: 1 }, { Id: 2, Username: 'dev', Role: 2 }];
  const teams = [{ Id: 1, Name: 'ops' }];
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { message: 'Unauthorized', details: 'A valid authorisation token is missing' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', details: 'rate limited' } };
    const p = req.path.replace('/api', '');
    if (p === '/endpoints') {
      const start = Number(req.query.get('start') || 0);
      const limit = Number(req.query.get('limit') || 0) || envs.length;
      return { headers: { 'x-total-count': String(envs.length) }, json: envs.slice(start, start + limit) };
    }
    if (p === '/stacks') return { json: stacks };
    if (p === '/endpoint_groups') return { json: groups };
    if (p === '/users') return { json: users };
    if (p === '/teams') return { json: teams };
    const m = p.match(/^\/endpoints\/(\d+)\/docker\/containers\/json$/);
    if (m && req.query.get('all') === '1') {
      if (containers[m[1]]) return { json: containers[m[1]] };
      if (Number(m[1]) <= envs.length) return { json: [] };
    }
    return { status: 404, json: { message: 'Not found', details: 'Unable to find an environment with the specified identifier' } };
  };
  const advance = () => {
    containers[1][2] = { ...containers[1][2], State: 'running', Status: 'Up 1 minute' };
    containers[2].push(ctr('c10', 'cache', 'running'));
    users.push({ Id: 3, Username: 'viewer', Role: 2 });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createPortainerApi, ORIGIN };
