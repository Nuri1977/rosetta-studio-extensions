'use strict';
// Recorded GLPI REST API for the tests, written by hand in the shape of GLPI's
// API documentation (apirest.md in the GLPI sources, shown at
// /apirest.php); NOT captured from a real server. Every record in it is made
// up.
//
// GET /initSession with "Authorization: user_token ..." (and App-Token)
// answers { session_token }; calls send Session-Token. Item lists are plain
// arrays paged with range=from-to: 206 and Content-Range "from-to/total" for
// part of the list, 200 for all of it, 400 ERROR_RANGE_EXCEED_TOTAL past the
// end. Errors are ["ERROR_CODE", "message"].

const ORIGIN = 'https://glpi.example.com';
const USER_TOKEN = 'glpiRecordedUserToken01';
const APP_TOKEN = 'glpiRecordedAppToken01';

const createGlpiApi = () => {
  let calls = 0;
  const sessions = new Set();
  const t = (id, name, status, mod) => ({ id, entities_id: 0, name, date: '2026-12-20 09:00:00', closedate: status === 6 ? mod : null, solvedate: null, date_mod: mod, users_id_lastupdater: 2, status, users_id_recipient: 2, requesttypes_id: 1, content: `<p>${name}</p>`, urgency: 3, impact: 3, priority: 3, itilcategories_id: 4, type: 1, global_validation: 1, time_to_resolve: null, actiontime: 0, is_deleted: 0, locations_id: 0, date_creation: '2026-12-20 09:00:00', links: [] });
  const items = {
    Ticket: [t(1, 'Printer jammed', 1, '2026-12-20 10:00:00'), t(2, 'No network', 6, '2026-12-21 10:00:00')],
    Computer: Array.from({ length: 200 }, (_, i) => ({ id: i + 1, entities_id: 0, name: `PC-${String(i + 1).padStart(3, '0')}`, serial: `SN${1000 + i}`, otherserial: '', contact: 'jdoe@WS', comment: '', date_mod: '2026-12-01 09:00:00', date_creation: '2026-11-01 09:00:00', states_id: 1, locations_id: 3, manufacturers_id: 2, computermodels_id: 5, computertypes_id: 1, users_id: 2, groups_id: 0, is_deleted: 0, uuid: `uuid-${i}` })),
    Software: [{ id: 1, entities_id: 0, name: 'LibreOffice', comment: '', manufacturers_id: 7, softwarecategories_id: 1, is_deleted: 0, date_mod: '2026-12-01 09:00:00', date_creation: '2026-11-01 09:00:00' }],
    User: [{ id: 2, name: 'glpi', realname: 'Admin', firstname: 'GLPI', phone: '', mobile: '', is_active: 1, last_login: '2026-12-22 08:00:00', date_mod: '2026-12-01 09:00:00', date_creation: '2026-11-01 09:00:00', entities_id: 0, profiles_id: 4, usertitles_id: 0, usercategories_id: 0, is_deleted: 0 }],
    Group: [{ id: 1, entities_id: 0, name: 'Helpdesk', completename: 'Helpdesk', comment: '', groups_id: 0, level: 1, date_mod: '2026-12-01 09:00:00', date_creation: '2026-11-01 09:00:00' }],
    Entity: [{ id: 0, name: 'Root entity', completename: 'Root entity', entities_id: -1, level: 1, comment: '', date_mod: '2026-12-01 09:00:00', date_creation: '2026-11-01 09:00:00' }],
  };
  const handler = (req) => {
    if (req.headers['app-token'] !== APP_TOKEN) return { status: 400, json: ['ERROR_WRONG_APP_TOKEN_PARAMETER', 'parameter app_token seems wrong'] };
    if (req.path === '/apirest.php/initSession') {
      if (req.headers.authorization !== `user_token ${USER_TOKEN}`) return { status: 401, json: ['ERROR_GLPI_LOGIN_USER_TOKEN', 'parameter user_token seems invalid'] };
      const s = `session${sessions.size + 1}`;
      sessions.add(s);
      return { json: { session_token: s } };
    }
    if (!sessions.has(req.headers['session-token'])) return { status: 401, json: ['ERROR_SESSION_TOKEN_INVALID', 'session_token seems invalid'] };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, text: 'busy' };
    if (req.path === '/apirest.php/getFullSession') return { json: { session: { glpiID: 2, glpiname: 'glpi', glpiactiveprofile: { name: 'Super-Admin' } } } };
    const list = items[req.path.replace('/apirest.php/', '')];
    if (!list) return { status: 400, json: ['ERROR_RESOURCE_NOT_FOUND_NOR_COMMONDBTM', 'resource not found or not an instance of CommonDBTM'] };
    const [from, to] = (req.query.get('range') || '0-49').split('-').map(Number);
    const sorted = [...list].sort((a, b) => a.id - b.id);
    if (from >= sorted.length && sorted.length) return { status: 400, json: ['ERROR_RANGE_EXCEED_TOTAL', 'Provided range exceed total count of data'] };
    const page = sorted.slice(from, to + 1);
    const end = from + page.length - 1;
    return { status: page.length < sorted.length ? 206 : 200, headers: { 'content-range': `${from}-${end}/${sorted.length}`, 'accept-range': 'Ticket 1000' }, json: page };
  };
  const advance = () => { items.Ticket.push(t(3, 'New mouse', 1, '2026-12-23 10:00:00')); items.Ticket[0].status = 5; };
  return { handler, userToken: USER_TOKEN, appToken: APP_TOKEN, advance };
};

module.exports = { createGlpiApi, ORIGIN };
