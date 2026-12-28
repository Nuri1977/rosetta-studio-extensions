'use strict';
// Recorded CompanyCam API for the tests, written by hand in the shape of
// CompanyCam's API reference (docs.companycam.com); NOT captured from a real
// account. Every name in it is made up.
//
// Bearer token on https://api.companycam.com/v2. Lists answer a plain list
// and take page and per_page; times are Unix seconds. Errors are
// { errors: [text] }; one 429 on the way.

const ORIGIN = 'https://api.companycam.com';
const KEY = 'cc_recorded_access_token';
const DAY = 86400;

const createCompanycamApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.UTC(2026, 0, 1) / 1000);
  const projects = [];
  const addProject = (k) => projects.push({ id: String(50000 + k), company_id: '77', creator_id: '9', creator_type: 'User', creator_name: 'Ana Roofer', status: k === 2 ? 'deleted' : 'active', archived: k === 3, name: `Job ${k}`, address: { street_address_1: `${k} Elm St`, street_address_2: '', city: 'Omaha', state: 'NE', postal_code: '68102', country: 'US' }, coordinates: { lat: 41.25, lon: -95.93 }, featured_image: [], project_url: `https://app.companycam.com/projects/${50000 + k}`, embedded_project_url: '', integrations: [], slug: `job-${k}`, public: false, geofence: [], primary_contact: null, notepad: '', created_at: T0 + k * 60, updated_at: T0 + DAY + k * 60 });
  for (let k = 1; k <= 120; k += 1) addProject(k);
  const photos = [{ id: '700001', company_id: '77', creator_id: '9', creator_type: 'User', creator_name: 'Ana Roofer', project_id: '50001', processing_status: 'processed', coordinates: { lat: 41.2501, lon: -95.9301 }, uris: [{ type: 'original', uri: 'https://img.companycam.com/o/700001.jpg' }], hash: 'abc123', description: 'Ridge cap', internal: false, photo_url: 'https://app.companycam.com/photos/700001', captured_at: T0 + 2 * DAY, created_at: T0 + 2 * DAY + 30, updated_at: T0 + 2 * DAY + 30 }];
  const users = [{ id: '9', company_id: '77', email_address: 'ana@example.com', status: 'active', first_name: 'Ana', last_name: 'Roofer', profile_image: [], phone_number: '5555550142', created_at: T0, updated_at: T0, user_url: 'https://app.companycam.com/users/9', user_role: 'admin' }];
  const tags = [{ id: '31', company_id: '77', display_value: 'Before', value: 'before', created_at: T0, updated_at: T0 }];
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('per_page') || 50), 100);
    const no = Number(q.get('page') || 1);
    return { json: rows.slice((no - 1) * size, no * size) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: ['The access token is invalid'] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: ['Rate limit exceeded'] } };
    if (req.path === '/v2/company') return { json: { id: '77', name: 'Recorded Roofing', status: 'active' } };
    const rows = { '/v2/projects': projects, '/v2/photos': photos, '/v2/users': users, '/v2/tags': tags }[req.path];
    return rows ? page(rows, req.query) : { status: 404, json: { errors: ['Not found'] } };
  };
  return { key: KEY, handler, advance: () => addProject(121) };
};

module.exports = { createCompanycamApi, ORIGIN };
