'use strict';
// Recorded KnowBe4 Reporting API for the tests, written by hand in the shape of
// KnowBe4's Reporting API documentation (developer.knowbe4.com/rest/reporting);
// NOT captured from a real account. Every name and address in it is made up.
//
// Authorization: Bearer <key>. Lists are plain arrays and take page and
// per_page (500 at most). Errors are { message }.

const ORIGIN = 'https://eu.api.knowbe4.com';
const KEY = 'eyJhbGciOiJIUzI1NiJ9.example.reporting';
const DAY = 24 * 3600 * 1000;

const createKnowbe4Api = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * DAY;
  const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, '.000Z');
  const data = {
    users: Array.from({ length: 640 }, (_, k) => ({ id: k + 1, employee_number: `E${k}`, first_name: `First${k}`, last_name: `Last${k}`, email: `user${k}@example.com`, job_title: 'Analyst', phone_number: '', mobile_phone_number: '', location: 'Berlin', division: '', department: 'Ops', organization: 'Acme', manager_name: '', manager_email: '', language: 'English - United States', status: k === 9 ? 'archived' : 'active', groups: [1, 2], aliases: [], phish_prone_percentage: (k % 10) * 1.5, current_risk_score: 30.2, provisioning_managed: false, employee_start_date: null, joined_on: iso(T0), last_sign_in: iso(T0 + k * 3600 * 1000), archived_at: k === 9 ? iso(T0 + DAY) : null })),
    groups: [{ id: 1, name: 'Everyone', group_type: 'console_group', provisioning_guid: null, member_count: 640, current_risk_score: 30.2, status: 'active' }, { id: 2, name: 'Clicked last test', group_type: 'smart_group', provisioning_guid: null, member_count: 12, current_risk_score: 44.1, status: 'active' }],
    'phishing/campaigns': [{ campaign_id: 11, name: 'Quarterly', status: 'Active', hidden: false, groups: [{ group_id: 1, name: 'Everyone' }], frequency: 'Quarterly', send_duration: '3 Business Days', track_duration: '7 Days', difficulty_filter: [1, 2, 3], last_phish_prone_percentage: 4.5, psts_count: 2, last_run: iso(T0 + 30 * DAY), create_date: iso(T0) }],
    'phishing/security_tests': [1, 2].map((k) => ({ pst_id: 100 + k, campaign_id: 11, name: `Quarterly #${k}`, status: 'Closed', groups: [{ group_id: 1, name: 'Everyone' }], categories: [{ category_id: 3, name: 'Banking' }], template: { id: 9, name: 'Wire transfer' }, landing_page: { id: 2, name: 'Oops' }, phish_prone_percentage: 4.5, duration: 7, scheduled_count: 640, delivered_count: 638, opened_count: 300, clicked_count: 29, replied_count: 1, attachment_open_count: 0, macro_enabled_count: 0, data_entered_count: 3, qr_code_scanned_count: 0, reported_count: 210, bounced_count: 2, started_at: iso(T0 + k * 30 * DAY) })),
    'training/campaigns': [{ campaign_id: 21, name: 'Onboarding', status: 'In Progress', groups: [{ group_id: 1, name: 'Everyone' }], content: [{ store_purchase_id: 31, content_type: 'Store Purchase', name: 'Security Awareness 101' }], duration_type: 'Relative Duration', relative_duration: '2 weeks', auto_enroll: true, allow_multiple_enrollments: false, completion_percentage: 71.2, start_date: iso(T0), end_date: null }],
    'training/enrollments': Array.from({ length: 30 }, (_, k) => ({ enrollment_id: 500 + k, content_type: 'Store Purchase', module_name: 'Security Awareness 101', user: { id: k + 1, first_name: `First${k}`, last_name: `Last${k}`, email: `user${k}@example.com` }, campaign_name: 'Onboarding', status: k % 3 ? 'Passed' : 'Not Started', time_spent: k % 3 ? 900 : 0, policy_acknowledged: false, enrollment_date: iso(T0 + DAY), start_date: k % 3 ? iso(T0 + 2 * DAY) : null, completion_date: k % 3 ? iso(T0 + 3 * DAY) : null })),
    'training/store_purchases': [{ store_purchase_id: 31, content_type: 'Store Purchase', name: 'Security Awareness 101', description: 'Basics', type: 'Training Module', duration: 25, retired: false, publisher: 'KnowBe4', retirement_date: null, publish_date: iso(T0 - DAY), purchase_date: iso(T0) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'API rate limit exceeded' } };
    if (req.path === '/v1/account') return { json: { name: 'Acme', type: 'paid', domains: ['example.com'], admins: [], subscription_level: 'Diamond', number_of_seats: 700, current_risk_score: 30.2 } };
    const key = req.path.replace(/^\/v1\//, '');
    if (!data[key]) return { status: 404, json: { message: 'Not Found' } };
    const per = Math.min(Number(req.query.get('per_page') || 100), 500);
    const page = Number(req.query.get('page') || 1);
    return { json: data[key].slice((page - 1) * per, page * per) };
  };
  const advance = () => { data.users[0] = { ...data.users[0], job_title: 'Lead' }; data.groups.push({ id: 3, name: 'New hires', group_type: 'console_group', provisioning_guid: null, member_count: 0, current_risk_score: 0, status: 'active' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createKnowbe4Api, ORIGIN };
