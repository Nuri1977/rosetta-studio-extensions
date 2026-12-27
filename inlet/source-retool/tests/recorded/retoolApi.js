'use strict';
// Recorded Retool API for the tests, written by hand in the shape of the
// Retool API v2 documentation (docs.retool.com/reference/api); NOT captured
// from a real organization. Every name in it is made up.
//
// Bearer token on https://<org>.retool.com/api/v2. Lists answer
// { success, data, total_count, next_token, has_more } and take limit and
// next_token. Errors are { success: false, message }; one 429 on the way.

const ORIGIN = 'https://acme.retool.com';
const KEY = 'retool_01recordedtoken';
const DAY = 86400000;

const createRetoolApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const users = [];
  const addUser = (k) => users.push({ id: `user_${k}`, legacy_id: String(k), email: `user${k}@example.com`, active: k !== 3, created_at: iso(T0 + k * DAY), last_active: k === 1 ? iso(T0 + 150 * DAY) : null, first_name: `First${k}`, last_name: `Last${k}`, metadata: {}, is_admin: k === 1, user_type: k % 10 === 0 ? 'mobile' : 'default', two_factor_auth_enabled: k === 1 });
  for (let k = 1; k <= 105; k += 1) addUser(k);
  const groups = [{ id: 1, legacy_id: 1, name: 'admin', members: [{ id: 'user_1', email: 'user1@example.com', is_group_admin: true }], universal_app_access: 'own', universal_resource_access: 'own', universal_workflow_access: 'own', universal_query_library_access: 'own', user_list_access: true, audit_log_access: true, unpublished_release_access: true, usage_analytics_access: true, account_details_access: true, landing_page_app_id: null, created_at: iso(T0), updated_at: iso(T0) }, { id: 2, legacy_id: 2, name: 'Support', members: [], universal_app_access: 'use', universal_resource_access: 'none', universal_workflow_access: 'none', universal_query_library_access: 'none', user_list_access: false, audit_log_access: false, unpublished_release_access: false, usage_analytics_access: false, account_details_access: false, landing_page_app_id: 'app_1', created_at: iso(T0 + DAY), updated_at: iso(T0 + 2 * DAY) }];
  const apps = [1, 2, 3].map((k) => ({ id: `app_${k}`, legacy_id: String(10 + k), name: `App ${k}`, description: k === 1 ? 'Refund tool' : null, created_at: iso(T0 + k * DAY), updated_at: iso(T0 + 2 * k * DAY), folder_id: k === 3 ? 'folder_2' : 'folder_1', protected: k === 2, synced: false }));
  const folders = [{ id: 'folder_1', legacy_id: '1', name: 'root', parent_folder_id: null, is_system_folder: true, folder_type: 'app', created_at: iso(T0), last_updated_at: iso(T0) }, { id: 'folder_2', legacy_id: '2', name: 'Support tools', parent_folder_id: 'folder_1', is_system_folder: false, folder_type: 'app', created_at: iso(T0 + DAY), last_updated_at: iso(T0 + DAY) }];
  const page = (rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 100), 100);
    const start = Number(q.get('next_token') ? q.get('next_token').replace('tok_', '') : 0);
    const more = start + limit < rows.length;
    return { json: { success: true, data: rows.slice(start, start + limit), total_count: rows.length, next_token: more ? `tok_${start + limit}` : null, has_more: more } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { success: false, message: 'Unauthorized: invalid API token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { success: false, message: 'Too many requests' } };
    const lists = { '/api/v2/users': users, '/api/v2/groups': groups, '/api/v2/apps': apps, '/api/v2/folders': folders };
    if (lists[req.path]) return page(lists[req.path], req.query);
    return { status: 404, json: { success: false, message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => addUser(106) };
};

module.exports = { createRetoolApi, ORIGIN };
