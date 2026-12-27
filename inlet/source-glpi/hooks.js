'use strict';
// Code the GLPI config cannot say on its own.
//
// glpiAuth, the sign-in: GLPI's REST API first opens a session
// (GET /initSession with "Authorization: user_token ..." and, when the API
// client asks for one, an App-Token header), then takes the session token in
// a Session-Token header on every call. A session is kept for half an hour
// and shared by the syncs with the same settings.
//
// readItems, the reader of one item type: GLPI pages with range=from-to and
// answers 206 with a Content-Range header ("0-99/250"); asking past the end
// is an error (400 ERROR_RANGE_EXCEED_TOTAL), not an empty page, so the
// reader stops on the total.

const crypto = require('node:crypto');

const sessions = new Map(); // session tokens, by settings
const KEEP_MS = 30 * 60 * 1000;
const PAGE = 100;

const nameOf = (vars) => crypto.createHash('sha256').update(`${vars.url}|${vars.userToken}|${vars.appToken}`).digest('hex').slice(0, 32);

const refused = (detail) => {
  const out = new Error(`GLPI refused the sign-in${detail ? `: ${detail}` : ''}. Check the user API token, the app token if your API client has one, and that the REST API and sign-in with a user token are switched on (Setup → General → API).`);
  out.failureType = 'config_error';
  return out;
};

const textOf = (body) => (Array.isArray(body) ? body.filter((x) => typeof x === 'string').join(': ') : body && typeof body === 'object' ? body.message || '' : String(body || ''));

// auth hook: { headers } with a GLPI session token.
const glpiAuth = async (scope, { http }) => {
  const { vars } = scope;
  const app = vars.appToken ? { 'App-Token': vars.appToken } : {};
  const name = nameOf(vars);
  const session = sessions.get(name);
  if (session && Date.now() < session.until) return { headers: { 'Session-Token': session.token, ...app } };
  let res;
  try {
    res = await http.request({ method: 'GET', url: `${vars.url}/apirest.php/initSession`, headers: { authorization: `user_token ${vars.userToken}`, ...app }, retries: 2, errorText: (status, body) => textOf(body) });
  } catch (error) {
    if (error.status === 400 || error.status === 401 || error.status === 403) throw refused(textOf(error.body));
    throw error;
  }
  const token = res.body && res.body.session_token;
  if (!token) throw refused('no session token in the answer');
  sessions.set(name, { token, until: Date.now() + KEEP_MS });
  return { headers: { 'Session-Token': token, ...app } };
};

const header = (headers, key) => (headers && typeof headers.get === 'function' ? headers.get(key) : headers && headers[key]);

// read hook: every item of the type in slice.value, oldest ID first.
async function* readItems({ slice, send }) {
  for (let from = 0; ; from += PAGE) {
    let res;
    try {
      res = await send({ path: `/${slice.value}`, query: { range: `${from}-${from + PAGE - 1}`, sort: 'id', order: 'ASC', expand_dropdowns: 'false' } }); // eslint-disable-line no-await-in-loop
    } catch (error) {
      if (error.status === 400 && /ERROR_RANGE_EXCEED_TOTAL/.test(textOf(error.body))) return;
      throw error;
    }
    const list = Array.isArray(res.body) ? res.body : [];
    yield* list;
    const total = Number(String(header(res.headers, 'content-range') || '').split('/')[1]);
    if (list.length < PAGE || (Number.isFinite(total) && from + PAGE >= total)) return;
  }
}

// Not a hook: tests forget sessions.
const forgetSessions = () => sessions.clear();

module.exports = { glpiAuth, readItems, forgetSessions };
