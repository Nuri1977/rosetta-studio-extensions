'use strict';
// Recorded Canvas LMS REST API for the tests, written by hand in the shape of
// Instructure's API documentation (developerdocs.instructure.com/services/canvas);
// NOT captured from a real school. Every name and address in it is made up.
//
// Bearer token. Lists are plain arrays, per_page a page (10 by default), with
// the next page in the Link header (rel="next"). Errors are { errors: [{ message }] }; a rate limit is a 403 saying Rate Limit Exceeded.

const ORIGIN = 'https://school.example.edu';
const TOKEN = 'canvas_recorded';
const HOUR = 3600 * 1000;

const createCanvasApi = () => {
  let calls = 0;
  const T0 = Date.now() - 90 * 24 * HOUR;
  const iso = (t) => `${new Date(t).toISOString().slice(0, 19)}Z`;
  const accounts = [{ id: 1, name: 'Example School', uuid: 'acc-uuid', parent_account_id: null, root_account_id: null, workflow_state: 'active', default_time_zone: 'Europe/Skopje', sis_account_id: null }];
  const course = (id) => ({ id, account_id: 1, root_account_id: 1, enrollment_term_id: 1, name: `Course ${id}`, course_code: `C${id}`, workflow_state: 'available', sis_course_id: null, uuid: `c-${id}`, start_at: iso(T0), end_at: null, created_at: iso(T0), is_public: false, default_view: 'modules', license: 'private', time_zone: 'Europe/Skopje', total_students: 3, blueprint: false });
  const courses = [course(101), course(102)];
  const users = Array.from({ length: 140 }, (_, k) => ({ id: 1000 + k, name: `Student ${k}`, sortable_name: `${k}, Student`, short_name: `Student ${k}`, sis_user_id: null, login_id: `s${k}@example.edu`, created_at: iso(T0) }));
  const enrollment = (id, c, u, k) => ({ id, course_id: c, course_section_id: c * 10, user_id: u, type: k ? 'StudentEnrollment' : 'TeacherEnrollment', role: k ? 'StudentEnrollment' : 'TeacherEnrollment', role_id: k ? 3 : 4, enrollment_state: 'active', created_at: iso(T0), updated_at: iso(T0), start_at: null, end_at: null, last_activity_at: iso(T0 + k * HOUR), total_activity_time: 600 * k, grades: k ? { current_score: 80 + k, final_score: 70 + k, current_grade: 'B', final_grade: 'C' } : undefined, user: { id: u, name: 'not read' } });
  const enrollments = { 101: [enrollment(1, 101, 1000, 0), enrollment(2, 101, 1001, 1), enrollment(3, 101, 1002, 2)], 102: [enrollment(4, 102, 1003, 1)] };
  const page = (all, req) => {
    const per = Number(req.query.get('per_page') || 10);
    const p = Number(req.query.get('page') || 1);
    const next = new URLSearchParams(req.query); next.set('page', String(p + 1));
    const headers = p * per < all.length ? { link: `<${ORIGIN}${req.path}?${next}>; rel="next", <${ORIGIN}${req.path}?page=1&per_page=${per}>; rel="first"` } : {};
    return { headers, json: all.slice((p - 1) * per, p * per) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, headers: { 'www-authenticate': 'Bearer realm="canvas-lms"' }, json: { errors: [{ message: 'Invalid access token.' }] } };
    calls += 1;
    if (calls === 3) return { status: 403, headers: { 'retry-after': '1' }, text: '403 Forbidden (Rate Limit Exceeded)' };
    if (req.path === '/api/v1/users/self') return { json: { id: 1, name: 'Admin Example', short_name: 'Admin' } };
    if (req.path === '/api/v1/accounts') return page(accounts, req);
    if (req.path === '/api/v1/accounts/1/courses') return page(courses, req);
    if (req.path === '/api/v1/accounts/1/users') return page(users, req);
    const m = req.path.match(/^\/api\/v1\/courses\/(\d+)\/enrollments$/);
    if (m && enrollments[m[1]]) return page(enrollments[m[1]], req);
    return { status: 404, json: { errors: [{ message: 'The specified resource does not exist.' }] } };
  };
  const advance = () => { enrollments[102].push(enrollment(5, 102, 1004, 3)); };
  return { handler, token: TOKEN, advance };
};

module.exports = { createCanvasApi, ORIGIN };
