'use strict';
// Recorded Unleash Admin API for the tests, written by hand in the shape of
// Unleash's API reference (docs.getunleash.io/reference/api/unleash); NOT
// captured from a real instance. Every name in it is made up.
//
// The token is the whole Authorization header. Lists answer in one go:
// { version, projects }, { version, features }, { version, environments },
// { segments }, and /context a bare array. Errors are { id, name, message };
// one 429.

const ORIGIN = 'https://unleash.example.com';
const AUTH = '*:*.recorded_admin_token';
const HOUR = 3600 * 1000;

const createUnleashApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const projects = [{ id: 'default', name: 'Default', description: 'Default project', health: 90, featureCount: 25, memberCount: 4, mode: 'open', favorite: false, createdAt: iso(T0), updatedAt: null }, { id: 'checkout', name: 'Checkout', description: '', health: 100, featureCount: 5, memberCount: 2, mode: 'protected', favorite: true, createdAt: iso(T0 + HOUR), updatedAt: iso(T0 + 2 * HOUR) }];
  const feature = (k, project) => ({ name: `${project}.flag-${k}`, type: k % 3 ? 'release' : 'experiment', description: `Flag ${k}`, project, stale: k % 10 === 0, archived: false, impressionData: false, favorite: false, environments: [{ name: 'development', enabled: true, type: 'development' }, { name: 'production', enabled: k % 2 === 0, type: 'production' }], tags: k % 4 ? [] : [{ type: 'simple', value: 'ui' }], createdAt: iso(T0 + k * HOUR), lastSeenAt: k % 2 ? null : iso(T0 + (k + 1) * HOUR) });
  const features = { default: Array.from({ length: 25 }, (_, k) => feature(k, 'default')), checkout: Array.from({ length: 5 }, (_, k) => feature(k, 'checkout')) };
  const environments = [{ name: 'development', type: 'development', enabled: true, protected: false, sortOrder: 1, projectCount: 2, apiTokenCount: 1, enabledToggleCount: 30 }, { name: 'production', type: 'production', enabled: true, protected: true, sortOrder: 2, projectCount: 2, apiTokenCount: 2, enabledToggleCount: 15 }];
  const segments = [{ id: 1, name: 'beta-users', description: 'Beta testers', project: null, constraints: [{ contextName: 'userId', operator: 'IN', values: ['1', '2'] }], createdBy: 'admin', createdAt: iso(T0) }];
  const context = [{ name: 'appName', description: 'Application name', stickiness: false, sortOrder: 1, legalValues: [], createdAt: iso(T0) }, { name: 'tenant', description: 'Customer tenant', stickiness: true, sortOrder: 10, legalValues: [{ value: 'acme' }], createdAt: iso(T0) }];
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { id: 'e1', name: 'AuthenticationRequired', message: 'You must log in to use Unleash. Your request had no authorization header, so we could not authorize you.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { name: 'TooManyRequests', message: 'Too many requests' } };
    const p = req.path.replace('/api/admin', '');
    if (p === '/projects') return { json: { version: 1, projects } };
    const m = p.match(/^\/projects\/([\w-]+)\/features$/);
    if (m) return { json: { version: 2, features: features[m[1]] || [] } };
    if (p === '/environments') return { json: { version: 1, environments } };
    if (p === '/segments') return { json: { segments } };
    if (p === '/context') return { json: context };
    return { status: 404, json: { name: 'NotFoundError', message: 'Could not find the resource' } };
  };
  return { handler, advance: () => features.checkout.push(feature(5, 'checkout')) };
};

module.exports = { createUnleashApi, ORIGIN };
