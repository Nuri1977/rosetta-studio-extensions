'use strict';
// Recorded LearnDash REST API v2 for the tests, written by hand in the shape of
// LearnDash's REST API documentation (developers.learndash.com); NOT captured
// from a real site. Every name in it is made up.
//
// Basic sign-in with a WordPress application password on
// https://academy.example.com/wp-json/ldlms/v2. Lists answer a plain list,
// take page and per_page (100 at most), and send a Link header with rel="next"
// while there are more pages. Times come as local date and date_gmt without a
// zone. Errors are { code, message, data: { status } }; one 429 on the way.

const ORIGIN = 'https://academy.example.com';
const USER = 'admin';
const PASSWORD = 'abcd efgh ijkl mnop qrst uvwx';
const DAY = 86400000;

const createLearndashApi = () => {
  let calls = 0;
  const T0 = Date.UTC(2026, 0, 1);
  const gmt = (t) => new Date(t).toISOString().slice(0, 19);
  const base = (id, type, k, extra) => ({ id, date: gmt(T0 + k * 3600000 + 3600000), date_gmt: gmt(T0 + k * 3600000), modified: gmt(T0 + DAY + k * 3600000 + 3600000), modified_gmt: gmt(T0 + DAY + k * 3600000), slug: `${type}-${k}`, status: 'publish', type, link: `${ORIGIN}/${type}/${type}-${k}/`, title: { rendered: `${type} ${k}` }, content: { rendered: '<p>Body</p>', protected: false }, author: 1, featured_media: 0, menu_order: k, ...extra });
  const courses = [];
  const addCourse = (k) => courses.push(base(100 + k, 'sfwd-courses', k, { status: k === 3 ? 'draft' : 'publish', price_type: k === 1 ? 'paynow' : 'open', price_type_paynow_price: k === 1 ? '49' : '', price_type_subscribe_price: '', certificate: k === 1 ? 900 : 0, course_prerequisite_enabled: false, course_points_enabled: false, materials_enabled: k === 1 }));
  for (let k = 1; k <= 230; k += 1) addCourse(k);
  const lessons = [base(2001, 'sfwd-lessons', 1, { course: 101, is_sample: true })];
  const topics = [base(3001, 'sfwd-topic', 1, { course: 101, lesson: 2001 })];
  const quizzes = [base(4001, 'sfwd-quiz', 1, { course: 101, lesson: 2001 })];
  const groups = [base(5001, 'groups', 1, { price_type: 'closed', certificate: 0 })];
  const page = (req, rows) => {
    const size = Math.min(Number(req.query.get('per_page') || 10), 100);
    const no = Number(req.query.get('page') || 1);
    const pages = Math.max(Math.ceil(rows.length / size), 1);
    if (no > pages) return { status: 400, json: { code: 'rest_post_invalid_page_number', message: 'The page number requested is larger than the number of pages available.', data: { status: 400 } } };
    const headers = { 'x-wp-total': String(rows.length), 'x-wp-totalpages': String(pages) };
    if (no < pages) {
      const next = new URLSearchParams(req.query);
      next.set('page', String(no + 1));
      headers.link = `<${ORIGIN}${req.path}?${next}>; rel="next"`;
    }
    return { headers, json: rows.slice((no - 1) * size, no * size) };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${USER}:${PASSWORD}`).toString('base64')}`) return { status: 401, json: { code: 'incorrect_password', message: 'The provided password is an invalid application password.', data: { status: 401 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'too_many_requests', message: 'Too many requests', data: { status: 429 } } };
    const rows = { '/wp-json/ldlms/v2/sfwd-courses': courses, '/wp-json/ldlms/v2/sfwd-lessons': lessons, '/wp-json/ldlms/v2/sfwd-topic': topics, '/wp-json/ldlms/v2/sfwd-quiz': quizzes, '/wp-json/ldlms/v2/groups': groups }[req.path];
    return rows ? page(req, rows) : { status: 404, json: { code: 'rest_no_route', message: 'No route was found matching the URL and request method.', data: { status: 404 } } };
  };
  return { user: USER, password: PASSWORD, handler, advance: () => addCourse(231) };
};

module.exports = { createLearndashApi, ORIGIN };
