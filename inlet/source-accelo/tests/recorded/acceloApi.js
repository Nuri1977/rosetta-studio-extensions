'use strict';
// Recorded Accelo API for the tests, written by hand in the shape of
// Accelo's API documentation (api.accelo.com/docs); NOT captured from a real
// account. Every name in it is made up.
//
// A service application gets a token from POST /oauth2/v0/token (client ID
// and secret by basic sign-in, grant_type client_credentials, a scope), on
// <deployment>.api.accelo.com. Lists under /api/v0 take _limit (at most
// 100), _page (from 0) and _fields, and answer { response, meta: { status,
// message } }. Dates are seconds since 1970, sent as text.

const ORIGIN = 'https://acme.api.accelo.com';
const CLIENT_ID = 'accelo-client-recorded';
const CLIENT_SECRET = 'accelo-secret-recorded';
const TOKEN = 'accelo-recorded-access-token';
const T0 = Date.UTC(2026, 0, 1) / 1000;
const s = (n) => String(n);

const createAcceloApi = () => {
  let calls = 0;
  const companies = [];
  const addCompany = (k) => companies.push({ id: s(100 + k), name: `Client ${k}`, website: `client${k}.example`, phone: '', fax: '', standing: k % 9 ? 'active' : 'inactive', status: s(1), comments: '', custom_id: '', date_created: s(T0 + k * 3600), date_modified: s(T0 + k * 3600), date_last_interacted: k % 2 ? s(T0 + k * 7200) : null });
  for (let k = 0; k < 230; k += 1) addCompany(k);
  const contacts = Array.from({ length: 40 }, (_, k) => ({ id: s(500 + k), firstname: `Pat${k}`, surname: 'Lee', email: `pat${k}@client.example`, phone: '', mobile: '', title: 'Mx', standing: 'active', status: s(1), default_affiliation: s(900 + k), date_created: s(T0), date_modified: s(T0 + k), date_last_interacted: null }));
  const jobs = Array.from({ length: 12 }, (_, k) => ({ id: s(70 + k), title: `Project ${k}`, description: '', against_type: 'company', against_id: s(100 + k), company: s(100 + k), manager: s(1), standing: k % 3 ? 'active' : 'complete', status: s(2), type: s(1), date_created: s(T0), date_started: s(T0 + 86400), date_due: s(T0 + 30 * 86400), date_completed: k % 3 ? null : s(T0 + 20 * 86400), date_modified: s(T0 + k) }));
  const issues = Array.from({ length: 25 }, (_, k) => ({ id: s(3000 + k), title: `Ticket ${k}`, description: 'Help', against_type: 'company', against_id: s(100 + (k % 5)), company: s(100 + (k % 5)), assignee: s(1 + (k % 2)), standing: k % 4 ? 'open' : 'closed', status: s(3), issue_type: s(1), class: s(1), date_submitted: s(T0 + k * 600), date_opened: s(T0 + k * 600), date_resolved: k % 4 ? null : s(T0 + k * 600 + 3600), date_closed: k % 4 ? null : s(T0 + k * 600 + 7200), date_modified: s(T0 + k * 600) }));
  const staff = [{ id: '1', firstname: 'Ada', surname: 'Lee', email: 'ada@acme.example', username: 'ada', position: 'Director', standing: 'active', access_level: 'administrator' }, { id: '2', firstname: 'Bo', surname: 'Ray', email: 'bo@acme.example', username: 'bo', position: 'Consultant', standing: 'active', access_level: 'professional' }];
  const basic = `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`;
  const handler = (req) => {
    if (req.path === '/oauth2/v0/token') {
      const body = req.body || {};
      if (req.method !== 'POST' || body.grant_type !== 'client_credentials') return { status: 400, json: { error: 'unsupported_grant_type', error_description: 'Grant type not supported' } };
      if (req.headers.authorization !== basic) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed' } };
      if (body.scope !== 'read(all)') return { status: 400, json: { error: 'invalid_scope', error_description: 'Unknown scope' } };
      return { json: { access_token: TOKEN, token_type: 'Bearer', expires_in: 2592000 } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { meta: { status: 'invalid_token', message: 'The access token is not valid' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { meta: { status: 'rate_limited', message: 'Too many requests' } } };
    const all = { companies, contacts, jobs, issues, staff }[req.path.replace('/api/v0/', '')];
    if (!all) return { status: 404, json: { meta: { status: 'not_found', message: 'Not found' } } };
    const limit = Math.min(Number(req.query.get('_limit') || 10), 100);
    const page = Number(req.query.get('_page') || 0);
    return { json: { response: all.slice(page * limit, (page + 1) * limit), meta: { status: 'ok', message: 'Everything executed as expected.' } } };
  };
  return { clientId: CLIENT_ID, clientSecret: CLIENT_SECRET, handler, advance: () => { addCompany(230); companies[6].name = 'Client 6, renamed'; } };
};

module.exports = { createAcceloApi, ORIGIN };
