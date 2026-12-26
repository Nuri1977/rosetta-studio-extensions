'use strict';
// Recorded TalentLMS REST API v1 for the tests, written by hand in the shape of
// TalentLMS's API documentation (www.talentlms.com/pages/docs/TalentLMS-API-Documentation.pdf);
// NOT captured from a real account. Every name and address in it is made up.
//
// Basic sign-in with the key as user name. Lists come whole as arrays; a user
// by id carries its courses. Errors are { error: { type, message } }; one 429.

const ORIGIN = 'https://acme.talentlms.com';
const KEY = 'tlms_recorded';
const DAY = 24 * 3600 * 1000;

const createTalentlmsApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * DAY;
  const dmy = (t) => { const d = new Date(t); const p = (x) => String(x).padStart(2, '0'); return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}, ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:00`; };
  const user = (k) => ({ id: String(k), login: `learner${k}`, first_name: 'Learner', last_name: String(k), email: `learner${k}@example.com`, restrict_email: '0', user_type: k === 1 ? 'SuperAdmin' : 'Learner-Type', timezone: '(GMT +01:00) Skopje', language: 'en', status: k === 3 ? 'inactive' : 'active', deactivation_date: '', level: String(k), points: String(10 * k), created_on: dmy(T0 + k * DAY), last_updated: dmy(T0 + (k + 1) * DAY), last_updated_timestamp: String(Math.floor((T0 + (k + 1) * DAY) / 1000)), avatar: '', bio: '', login_key: `https://acme.talentlms.com/index/autologin/key:k${k}` });
  const users = [user(1), user(2), user(3)];
  const course = (k) => ({ id: String(100 + k), name: `Course ${k}`, code: `C${k}`, category_id: k === 3 ? null : '7', description: 'About the course', price: '&#36;0.00', status: 'active', creation_date: dmy(T0 + k * DAY), last_update_on: dmy(T0 + (k + 2) * DAY), creator_id: '1', hide_from_catalog: '0', time_limit: '0', level: null, shared: 0, shared_url: '', avatar: '', big_avatar: '', certification: k === 1 ? 'Classic' : null, certification_duration: null });
  const courses = [course(1), course(2), course(3)];
  const enrol = (c, pct) => ({ id: String(100 + c), name: `Course ${c}`, role: 'learner', enrolled_on: dmy(T0 + 3 * DAY), enrolled_on_timestamp: String(Math.floor((T0 + 3 * DAY) / 1000)), completed_on: pct === '100' ? dmy(T0 + 9 * DAY) : '', completion_status: pct === '100' ? 'Completed' : 'In Progress', completion_percentage: pct, expired_on: '', total_time: '1h 5m', total_time_seconds: 3900 });
  const enrolments = { 1: [], 2: [enrol(1, '100'), enrol(2, '40')], 3: [enrol(1, '0')] };
  const groups = [{ id: '11', name: 'Sales team', description: '', key: 'gk11', price: '&#36;0.00', owner_id: '1', belongs_to_branch: null, max_redemptions: null, redemptions_sofar: null, users: [{ id: '2', name: 'Learner 2' }], courses: [{ id: '101', name: 'Course 1' }] }];
  const branches = [{ id: '21', name: 'skopje', description: 'Skopje office', avatar: '', theme: 'Default', badge_set_id: '1', language: 'en', timezone: '(GMT +01:00) Skopje', signup_method: 'manual', internal_announcement: '', external_announcement: '', users: [], courses: [] }];
  const categories = [{ id: '7', name: 'Onboarding', price: '&#36;0.00', parent_category_id: null }, { id: '8', name: 'Safety', price: '&#36;0.00', parent_category_id: '7' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { error: { type: 'authentication_error', message: 'Invalid API key provided' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { type: 'rate_limit', message: 'API rate limit exceeded' } } };
    const p = req.path.replace('/api/v1', '');
    if (p === '/siteinfo') return { json: { total_users: String(users.length), total_courses: '3', total_categories: '2', total_groups: '1', total_branches: '1', monthly_active_users: 2, signup_method: 'manual', paypal_email: '', domain_map: '', date_format: 'DDMMYYYY', domain: 'acme' } };
    if (p === '/users') return { json: users };
    const m = p.match(/^\/users\/id:(\d+)$/);
    if (m) { const u = users.find((x) => x.id === m[1]); return u ? { json: { ...u, courses: enrolments[m[1]] || [], branches: [], groups: [], certifications: [], badges: [] } } : { status: 404, json: { error: { type: 'invalid_request_error', message: 'The requested user does not exist' } } }; }
    if (p === '/courses') return { json: courses };
    if (p === '/groups') return { json: groups };
    if (p === '/branches') return { json: branches };
    if (p === '/categories') return { json: categories };
    return { status: 404, json: { error: { type: 'invalid_request_error', message: 'Not found' } } };
  };
  return { handler, token: KEY, advance: () => { users.push(user(4)); enrolments[4] = [enrol(3, '0')]; } };
};

module.exports = { createTalentlmsApi, ORIGIN };
