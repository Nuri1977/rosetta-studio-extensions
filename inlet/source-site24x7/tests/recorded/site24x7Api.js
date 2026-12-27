'use strict';
// Recorded Site24x7 REST API and Zoho accounts server for the tests, written
// by hand in the shape of Site24x7's API documentation (site24x7.com/help/api)
// and Zoho's OAuth documentation; NOT captured from a real account. Every
// record in it is made up.
//
// A Self Client's refresh token is traded at accounts.zoho.com/oauth/v2/token
// (HTTP 200 with {"error": ...} when refused). API calls send
// "Authorization: Zoho-oauthtoken ..." and "Accept: application/json;
// version=2.0", and answer { code: 0, message: "success", data }. Lists are
// not paged.

const CLIENT_ID = '1000.RECORDEDSITE24X7';
const CLIENT_SECRET = 'site24x7RecordedSecret';
const REFRESH_TOKEN = '1000.recordedrefresh.site24x7';

const createSite24x7Api = () => {
  let calls = 0;
  const issued = new Set();
  const token = (req) => {
    if (req.method !== 'POST' || req.path !== '/oauth/v2/token') return { status: 404, text: 'Not Found' };
    const b = req.body || {};
    if (b.client_id !== CLIENT_ID || b.client_secret !== CLIENT_SECRET) return { json: { error: 'invalid_client' } };
    if (b.refresh_token !== REFRESH_TOKEN) return { json: { error: 'invalid_code' } };
    const access = `1000.access.${issued.size + 1}`;
    issued.add(access);
    return { json: { access_token: access, api_domain: 'https://www.zohoapis.com', token_type: 'Bearer', expires_in: 3600 } };
  };
  const mon = (id, name, type, state) => ({ monitor_id: id, display_name: name, type, website: type === 'URL' ? `https://${name}` : undefined, state, check_frequency: '5', timeout: 30, location_profile_id: 'lp1', notification_profile_id: 'np1', threshold_profile_id: 'tp1', monitor_groups: ['g1'], user_group_ids: ['ug1'], tag_ids: [] });
  const data = {
    '/monitors': [mon('m1', 'shop.example.com', 'URL', 0), mon('m2', 'api.example.com', 'RESTAPI', 0), mon('m3', 'db-server', 'SERVER', 5)],
    '/monitor_groups': [{ group_id: 'g1', display_name: 'Shop', description: 'Shop monitors', health_threshold_count: 1, monitors: ['m1', 'm2'] }],
    '/maintenance': [{ maintenance_id: 'mw1', display_name: 'Patch night', description: '', maintenance_type: 3, start_date: '2026-12-28', end_date: '2026-12-28', start_time: '01:00', end_time: '03:00', timezone: 'Europe/Skopje', selection_type: 2, monitors: ['m3'], monitor_groups: [] }],
    '/notification_profiles': [{ profile_id: 'np1', profile_name: 'Default', rca_needed: true, notify_after_executing_actions: false, suppress_automation: false, escalation_wait_time: 0 }],
    '/location_profiles': [{ profile_id: 'lp1', profile_name: 'Europe', primary_location: '20', secondary_locations: ['21', '22'], restrict_alternate_location_polling: false }],
    '/users': [{ user_id: 'u1', display_name: 'Ops Admin', email_address: 'ops@example.com', user_role: 1, job_title: 2, selection_type: 0, user_groups: ['ug1'], notify_medium: [1] }],
    '/user_groups': [{ user_group_id: 'ug1', display_name: 'Admin group', attribute_group_id: 'ag1', product_id: 0, users: ['u1'] }],
  };
  const status = [{ monitor_id: 'm1', name: 'shop.example.com', monitor_type: 'URL', status: 1, last_polled_time: '2026-12-22T10:00:00+0100', unit: 'ms', attribute_key: 'RESPONSETIME', attribute_label: 'Response Time', attribute_value: 412, tags: [], locations: [{ location_name: 'Frankfurt', status: 1 }] }, { monitor_id: 'm2', name: 'api.example.com', monitor_type: 'RESTAPI', status: 0, last_polled_time: '2026-12-22T10:01:00+0100', down_reason: 'Connection timed out', duration: '12 Mins', unit: 'ms', attribute_key: 'RESPONSETIME', attribute_label: 'Response Time', attribute_value: 0, tags: [], locations: [] }, { monitor_id: 'm3', name: 'db-server', monitor_type: 'SERVER', status: 5, last_polled_time: '2026-12-22T09:00:00+0100', tags: [], locations: [] }];
  const api = (req) => {
    if (!issued.has(String(req.headers.authorization || '').replace(/^Zoho-oauthtoken /, '')) || !/^Zoho-oauthtoken /.test(req.headers.authorization)) return { status: 401, json: { code: 1100, message: 'Invalid OAuth token.' } };
    if (req.headers.accept !== 'application/json; version=2.0') return { status: 400, json: { code: 1000, message: 'version' } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    const p = req.path.replace(/^\/api/, '');
    if (p === '/current_status') return req.query.get('group_required') === 'false' ? { json: { code: 0, message: 'success', data: { monitors: status } } } : { json: { code: 0, message: 'success', data: { monitor_groups: [] } } };
    if (data[p]) return { json: { code: 0, message: 'success', data: data[p] } };
    return { status: 404, json: { code: 1001, message: 'Not found' } };
  };
  const advance = () => { data['/monitors'].push(mon('m4', 'mail.example.com', 'SMTP', 0)); status.push({ monitor_id: 'm4', name: 'mail.example.com', monitor_type: 'SMTP', status: 1, last_polled_time: '2026-12-23T10:00:00+0100', tags: [], locations: [] }); status[1].status = 1; };
  return { token, api, clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, refreshToken: REFRESH_TOKEN, advance };
};

module.exports = { createSite24x7Api };
