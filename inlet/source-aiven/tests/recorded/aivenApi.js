'use strict';
// Recorded Aiven API v1 for the tests, written by hand in the shape of Aiven's
// API documentation (api.aiven.io/doc); NOT captured from a real account.
// Every name and address in it is made up.
//
// Authorization: aivenv1 <token>. Lists are not paged. Errors are
// { message, errors: [{ message, status }] }.

const ORIGIN = 'https://api.aiven.io';
const TOKEN = 'aiven_recorded';

const createAivenApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')}T08:00:00Z`;
  const svc = (name, type, d) => ({ service_name: name, service_type: type, state: 'RUNNING', plan: 'startup-4', cloud_name: 'google-europe-west1', node_count: 1, disk_space_mb: 81920, termination_protection: false, project_vpc_id: null, tags: { team: 'data' }, create_time: t(d), update_time: t(d + 1), service_uri: 'redacted' });
  const services = { 'acme-prod': [svc('pg-main', 'pg', 1), svc('kafka-events', 'kafka', 2), svc('os-logs', 'opensearch', 3)], 'acme-dev': [svc('pg-dev', 'pg', 4), svc('valkey-cache', 'valkey', 5)], 'acme-sandbox': [] };
  const user = (e, n, role) => ({ user_email: e, real_name: n, member_type: role, billing_contact: false, team_id: null, team_name: null, create_time: t(1) });
  const users = { 'acme-prod': [user('dana@example.com', 'Dana Lee', 'admin'), user('sam@example.com', 'Sam Ito', 'read_only')], 'acme-dev': [user('dana@example.com', 'Dana Lee', 'admin'), user('kim@example.com', 'Kim Roe', 'developer')], 'acme-sandbox': [user('dana@example.com', 'Dana Lee', 'admin'), user('lee@example.com', 'Lee Park', 'operator')] };
  const handler = (req) => {
    if (req.headers.authorization !== `aivenv1 ${TOKEN}`) return { status: 403, json: { message: 'Invalid token', errors: [{ message: 'Invalid token', status: 403 }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests', errors: [] } };
    if (req.path === '/v1/me') return { json: { user: { user: 'dana@example.com', real_name: 'Dana Lee', state: 'active' } } };
    if (req.path === '/v1/project') return { json: { projects: Object.keys(services).map((p, k) => ({ project_name: p, account_id: 'a1', organization_id: 'org1', billing_group_id: 'bg1', default_cloud: 'google-europe-west1', estimated_balance: `${k * 10}.00`, payment_method: 'card', country_code: 'FI', tags: {}, tech_emails: [{ email: 'ops@example.com' }] })) } };
    const m = req.path.match(/^\/v1\/project\/([\w-]+)\/(service|users|vpcs|integration_endpoint)$/);
    if (!m || !services[m[1]]) return { status: 404, json: { message: 'Project does not exist', errors: [] } };
    if (m[2] === 'service') return { json: { services: services[m[1]] } };
    if (m[2] === 'users') return { json: { users: users[m[1]], invitations: [] } };
    if (m[2] === 'vpcs') return { json: { vpcs: m[1] === 'acme-prod' ? [{ project_vpc_id: 'vpc-1', cloud_name: 'google-europe-west1', network_cidr: '10.1.0.0/24', state: 'ACTIVE', create_time: t(1), update_time: t(2) }] : [] } };
    return { json: { service_integration_endpoints: m[1] === 'acme-prod' ? [{ endpoint_id: 'ie-1', endpoint_name: 'datadog-eu', endpoint_type: 'datadog', user_config: { site: 'datadoghq.eu' } }] : [] } };
  };
  const advance = () => { services['acme-sandbox'].push(svc('pg-try', 'pg', 9)); users['acme-dev'].push(user('max@example.com', 'Max Ott', 'developer')); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createAivenApi, ORIGIN };
