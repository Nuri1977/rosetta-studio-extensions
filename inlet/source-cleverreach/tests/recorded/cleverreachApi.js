'use strict';
// Recorded CleverReach API for the tests, written by hand in the shape of the
// CleverReach REST API v3 documentation (rest.cleverreach.com); NOT captured
// from a real account. Every name in it is made up.
//
// POST /oauth/token.php with grant_type=client_credentials and the app's
// client ID and secret as basic auth gives an access token. /v3/groups,
// /v3/groups/{id}/receivers (page from 0, pagesize), /v3/forms and
// /v3/blacklist answer plain lists. Times are unix seconds. A refused app
// answers 401 { error, error_description }.

const ORIGIN = 'https://rest.cleverreach.com';
const CLIENT_ID = 'cr-client';
const CLIENT_SECRET = 'cr-secret';
const TOKEN = 'cr-access';
const T0 = 1782864000;

const createCleverReachApi = () => {
  let calls = 0;
  const receivers = { 11: [], 12: [] };
  const add = (g, k) => receivers[g].push({ id: g * 10000 + k, email: `r${k}@example.org`, activated: k % 9 ? T0 + k * 60 : 0, registered: T0 + k * 60, deactivated: 0, source: 'Form', last_ip: '198.51.100.4', last_location: 'Berlin', last_client: 'web', stamp: T0 + k * 60, active: k % 9 !== 0, bounced: 0, points: k % 5, tags: k % 4 ? [] : ['vip'], global_attributes: { firstname: `Name${k}` }, attributes: {} });
  for (let k = 0; k < 2350; k += 1) add(11, k);
  for (let k = 0; k < 40; k += 1) add(12, k);
  const basic = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`;
  const handler = (req) => {
    if (req.path === '/oauth/token.php') {
      const body = req.body || {};
      if (req.method !== 'POST' || body.grant_type !== 'client_credentials') return { status: 400, json: { error: 'unsupported_grant_type', error_description: 'The grant type is not supported' } };
      if (req.headers.authorization !== basic) return { status: 401, json: { error: 'invalid_client', error_description: 'The client credentials are invalid' } };
      return { json: { access_token: TOKEN, token_type: 'bearer', expires_in: 2592000, scope: 'oa basic receivers' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: { code: 401, message: 'Unauthorized: invalid token' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 429, message: 'Too many requests' } } };
    if (req.path === '/v3/groups') return { json: [{ id: 11, name: 'Newsletter', locked: false, backup: true, receiver_info: '', stamp: T0, last_mailing: T0 + 86400, last_changed: T0 + 3600 }, { id: 12, name: 'Beta testers', locked: false, backup: true, receiver_info: 'Opt-in at launch', stamp: T0, last_mailing: 0, last_changed: T0 }] };
    const m = req.path.match(/^\/v3\/groups\/(\d+)\/receivers$/);
    if (m) {
      const list = receivers[m[1]];
      if (!list) return { status: 404, json: { error: { code: 404, message: 'Group not found' } } };
      const page = Number(req.query.get('page') || 0); const size = Math.min(Number(req.query.get('pagesize') || 100), 5000);
      return { json: list.slice(page * size, (page + 1) * size) };
    }
    if (req.path === '/v3/forms') return { json: [{ id: 501, name: 'Footer sign-up', customer_tables_id: 11 }] };
    if (req.path === '/v3/blacklist') return { json: [{ email: 'noreply@example.net', comment: 'Asked to be left out', stamp: T0 }, { email: '*@spam.example', comment: '', stamp: T0 + 10 }] };
    return { status: 404, json: { error: { code: 404, message: 'Not found' } } };
  };
  return { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, handler, advance: () => { add(12, 40); receivers[11][5].email = 'changed@example.org'; } };
};

module.exports = { createCleverReachApi, ORIGIN };
