'use strict';
// Recorded FireHydrant REST API (v1) for the tests, written by hand in the
// shape of FireHydrant's API reference (docs.firehydrant.com); NOT captured
// from a real account. Every name in it is made up.
//
// Bearer API key on https://api.firehydrant.io/v1. Lists answer
// { data: [...], pagination: { count, page, items, pages, last, prev, next } }
// and take page and per_page. Errors are { detail }; one 429.

const ORIGIN = 'https://api.firehydrant.io';
const KEY = 'fhb-recorded-key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createFireHydrantApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const incidents = [];
  const addIncident = (k) => incidents.push({ id: `inc-${k}`, number: k + 1, name: `Login errors ${k}`, summary: '', description: '', current_milestone: k % 4 ? 'resolved' : 'started', severity: k % 2 ? 'SEV3' : 'SEV1', priority: 'P2', active: k % 4 === 0, private: false, incident_url: `https://app.firehydrant.io/incidents/inc-${k}`, tag_list: k % 5 ? [] : ['auth'], impacts: [{ type: 'service', impact: { name: 'Login' } }], created_by: { email: 'oncall@acme.example' }, started_at: iso(T0 + k * HOUR), created_at: iso(T0 + k * HOUR) });
  for (let k = 0; k < 205; k += 1) addIncident(k);
  const services = [{ id: 'svc1', name: 'Login', slug: 'login', description: 'Sign in', service_tier: 1, owner: { name: 'Identity' }, labels: { env: 'prod' }, created_at: iso(T0), updated_at: iso(T0) }];
  const environments = [{ id: 'env1', name: 'Production', slug: 'production', description: '', created_at: iso(T0), updated_at: iso(T0) }];
  const teams = [{ id: 'team1', name: 'Identity', slug: 'identity', description: '', memberships: [{ user: { name: 'Ola' } }], created_at: iso(T0), updated_at: iso(T0) }];
  const severities = ['SEV1', 'SEV2', 'SEV3'].map((s, k) => ({ slug: s, description: `Level ${k + 1}`, type: k ? 'unexpected_downtime' : 'gameday', position: k, created_at: iso(T0), updated_at: iso(T0) }));
  const page = (rows, q) => {
    const size = Number(q.get('per_page') || 20);
    const p = Number(q.get('page') || 1);
    const pages = Math.max(1, Math.ceil(rows.length / size));
    return { json: { data: rows.slice((p - 1) * size, p * size), pagination: { count: rows.length, page: p, items: size, pages, last: pages, prev: p > 1 ? p - 1 : null, next: p < pages ? p + 1 : null } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { detail: 'Invalid API key' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Rate limit exceeded' } };
    if (req.path === '/v1/ping') return { json: { response: 'pong', actor: { id: 'bot1', name: 'Warehouse bot', type: 'bot' } } };
    const rows = { '/v1/incidents': incidents, '/v1/services': services, '/v1/environments': environments, '/v1/teams': teams, '/v1/severities': severities }[req.path];
    if (rows) return page(rows, req.query);
    return { status: 404, json: { detail: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addIncident(205) };
};

module.exports = { createFireHydrantApi, ORIGIN };
