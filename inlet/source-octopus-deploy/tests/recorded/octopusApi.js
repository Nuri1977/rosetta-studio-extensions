'use strict';
// Recorded Octopus Deploy REST API for the tests, written by hand in the shape
// of Octopus's API documentation (octopus.com/docs/octopus-rest-api); NOT
// captured from a real server. Every name and address in it is made up.
//
// X-Octopus-ApiKey header. Lists are { ItemType, TotalResults, ItemsPerPage,
// Items, Links }, paged with skip and take; most lists live under a space
// (/api/Spaces-1/projects). Errors are { ErrorMessage, Errors }; one 429.

const ORIGIN = 'https://mycompany.octopus.app';
const KEY = 'API-RECORDED';
const HOUR = 3600 * 1000;

const createOctopusApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const spaces = [{ Id: 'Spaces-1', Name: 'Default', Slug: 'default', Description: '', IsDefault: true, TaskQueueStopped: false }, { Id: 'Spaces-2', Name: 'Platform', Slug: 'platform', Description: 'Infra', IsDefault: false, TaskQueueStopped: false }];
  const data = {
    'Spaces-1': {
      projects: [{ Id: 'Projects-1', SpaceId: 'Spaces-1', Name: 'Web', Slug: 'web', Description: 'The site', IsDisabled: false, ProjectGroupId: 'ProjectGroups-1', LifecycleId: 'Lifecycles-1', TenantedDeploymentMode: 'Untenanted' }],
      environments: ['Dev', 'Prod'].map((Name, k) => ({ Id: `Environments-${k + 1}`, SpaceId: 'Spaces-1', Name, Slug: Name.toLowerCase(), Description: '', SortOrder: k, UseGuidedFailure: k === 1, AllowDynamicInfrastructure: false })),
      machines: [{ Id: 'Machines-1', SpaceId: 'Spaces-1', Name: 'web-01', IsDisabled: false, HealthStatus: 'Healthy', StatusSummary: 'Octopus was able to connect.', Roles: ['web'], EnvironmentIds: ['Environments-1', 'Environments-2'], Endpoint: { CommunicationStyle: 'TentaclePassive', Thumbprint: 'not-read' }, MachinePolicyId: 'MachinePolicies-1' }],
      releases: Array.from({ length: 30 }, (_, k) => ({ Id: `Releases-${k + 1}`, SpaceId: 'Spaces-1', Version: `1.0.${k}`, ProjectId: 'Projects-1', ChannelId: 'Channels-1', ReleaseNotes: '', Assembled: iso(T0 + k * HOUR) })),
      deployments: Array.from({ length: 150 }, (_, k) => ({ Id: `Deployments-${k + 1}`, SpaceId: 'Spaces-1', Name: `Deploy to ${k % 2 ? 'Prod' : 'Dev'}`, ReleaseId: `Releases-${(k % 30) + 1}`, ProjectId: 'Projects-1', EnvironmentId: `Environments-${(k % 2) + 1}`, ChannelId: 'Channels-1', TenantId: null, TaskId: `ServerTasks-${k + 1}`, DeployedBy: 'ana', FailureEncountered: k % 25 === 0, Created: iso(T0 + k * HOUR) })),
    },
    'Spaces-2': { projects: [{ Id: 'Projects-2', SpaceId: 'Spaces-2', Name: 'Cluster', Slug: 'cluster', IsDisabled: true, ProjectGroupId: 'ProjectGroups-2', LifecycleId: 'Lifecycles-2' }], environments: [], machines: [], releases: [], deployments: [] },
  };
  const page = (all, req) => {
    const skip = Number(req.query.get('skip') || 0);
    const take = Number(req.query.get('take') || 30);
    return { json: { ItemType: 'Thing', TotalResults: all.length, ItemsPerPage: take, NumberOfPages: Math.ceil(all.length / take), Items: all.slice(skip, skip + take), Links: {} } };
  };
  const handler = (req) => {
    if (req.headers['x-octopus-apikey'] !== KEY) return { status: 401, json: { ErrorMessage: 'You must be logged in to perform this action. Please provide a valid API key or log in again.', Errors: [] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { ErrorMessage: 'Too many requests', Errors: [] } };
    if (req.path === '/api/users/me') return { json: { Id: 'Users-1', Username: 'ana', DisplayName: 'Ana' } };
    if (req.path === '/api/spaces') return page(spaces, req);
    const m = req.path.match(/^\/api\/(Spaces-\d+)\/(\w+)$/);
    if (m && data[m[1]] && data[m[1]][m[2]]) return page(data[m[1]][m[2]], req);
    return { status: 404, json: { ErrorMessage: 'The resource you requested was not found.', Errors: [] } };
  };
  const advance = () => { const d = data['Spaces-1']; d.machines[0] = { ...d.machines[0], HealthStatus: 'Unhealthy' }; d.deployments.push({ ...d.deployments[0], Id: 'Deployments-151', TaskId: 'ServerTasks-151', FailureEncountered: false, Created: iso(Date.now()) }); };
  return { handler, key: KEY, advance };
};

module.exports = { createOctopusApi, ORIGIN };
