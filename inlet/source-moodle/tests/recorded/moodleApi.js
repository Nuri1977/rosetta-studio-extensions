'use strict';
// Recorded Moodle web services for the tests, written by hand in the shape of
// Moodle's web service API documentation (docs.moodle.org/dev/Web_service_API_functions);
// NOT captured from a real site. Every name in it is made up.
//
// GET /webservice/rest/server.php with wstoken, wsfunction and
// moodlewsrestformat=json. A bad token answers 200 with
// { exception, errorcode: 'invalidtoken', message }. One 429 on the way (a
// proxy in front of the site).

const ORIGIN = 'https://learn.example.edu';
const KEY = 'a1b2c3d4e5f6recordedmoodletoken';

const createMoodleApi = () => {
  let calls = 0;
  const T0 = Math.floor(Date.UTC(2026, 0, 1) / 1000);
  const courses = [{ id: 1, shortname: 'Recorded', fullname: 'Recorded University', displayname: 'Recorded University', idnumber: '', categoryid: 0, format: 'site', summary: '', visible: 1, startdate: 0, enddate: 0, timecreated: T0, timemodified: T0 }];
  const addCourse = (k) => courses.push({ id: 1 + k, shortname: `C${k}`, fullname: `Course ${k}`, displayname: `Course ${k}`, idnumber: `c-${k}`, categoryid: k % 2 ? 2 : 3, format: 'topics', summary: '<p>About</p>', visible: k === 2 ? 0 : 1, lang: '', showgrades: 1, enablecompletion: 1, startdate: T0 + k * 86400, enddate: 0, timecreated: T0 + k * 60, timemodified: T0 + k * 120 });
  for (let k = 1; k <= 30; k += 1) addCourse(k);
  const categories = [{ id: 2, name: 'Science', idnumber: 'sci', description: '', descriptionformat: 1, parent: 0, sortorder: 10000, coursecount: 15, visible: 1, visibleold: 1, timemodified: T0, depth: 1, path: '/2', theme: '' }, { id: 3, name: 'Physics', idnumber: 'phy', description: '', descriptionformat: 1, parent: 2, sortorder: 20000, coursecount: 15, visible: 1, visibleold: 1, timemodified: T0, depth: 2, path: '/2/3', theme: '' }];
  const users = [{ id: 2, username: 'admin', firstname: 'Admin', lastname: 'User', fullname: 'Admin User', email: 'admin@learn.example.edu', department: '', firstaccess: T0, lastaccess: T0 + 9000, auth: 'manual', suspended: false, confirmed: true, lang: 'en', theme: '', timezone: '99', mailformat: 1, profileimageurlsmall: '', profileimageurl: '' }, { id: 3, username: 'student1', firstname: 'Stu', lastname: 'Dent', fullname: 'Stu Dent', email: 'stu@learn.example.edu', idnumber: 's-1', department: 'Physics', institution: 'Recorded', city: 'Skopje', country: 'MK', firstaccess: 0, lastaccess: 0, auth: 'manual', suspended: true, confirmed: true, lang: 'en', timezone: 'Europe/Skopje' }];
  const handler = (req) => {
    if (req.path !== '/webservice/rest/server.php') return { status: 404, text: 'Not found' };
    if (req.query.get('wstoken') !== KEY) return { json: { exception: 'moodle_exception', errorcode: 'invalidtoken', message: 'Invalid token - token not found' } };
    if (req.query.get('moodlewsrestformat') !== 'json') return { text: '<?xml version="1.0"?><RESPONSE/>' };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, text: 'Too many requests' };
    switch (req.query.get('wsfunction')) {
      case 'core_webservice_get_site_info': return { json: { sitename: 'Recorded University', username: 'admin', userid: 2, siteurl: ORIGIN, release: '4.5' } };
      case 'core_course_get_courses': return { json: courses };
      case 'core_course_get_categories': return { json: categories };
      case 'core_user_get_users':
        if (req.query.get('criteria[0][key]') !== 'email' || req.query.get('criteria[0][value]') !== '%') return { json: { exception: 'invalid_parameter_exception', errorcode: 'invalidparameter', message: 'Invalid parameter value detected' } };
        return { json: { users, warnings: [] } };
      default: return { json: { exception: 'dml_missing_record_exception', errorcode: 'invalidrecord', message: 'Cannot find record' } };
    }
  };
  return { key: KEY, handler, advance: () => addCourse(31) };
};

module.exports = { createMoodleApi, ORIGIN };
