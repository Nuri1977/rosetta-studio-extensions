'use strict';
// Recorded KoboToolbox API v2 for the tests, written by hand in the shape of
// KoboToolbox's API documentation (support.kobotoolbox.org/api.html); NOT
// captured from a real account. Every name and address in it is made up.
//
// Authorization: Token header. Lists are { count, next, previous, results }
// and page by the next link (limit/start). Errors are { detail }; one 429.

const ORIGIN = 'https://eu.kobotoolbox.org';
const TOKEN = 'kobo_recorded';
const HOUR = 3600 * 1000;

const createKoboApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
  const asset = (uid, type, deployed, k) => ({ url: `${ORIGIN}/api/v2/assets/${uid}/`, uid, name: `Form ${uid}`, asset_type: type, owner__username: 'field_team', has_deployment: deployed, deployment__active: deployed, deployment__submission_count: deployed ? 3 : 0, version_id: `v${k}`, date_created: iso(T0 + k * HOUR), date_modified: iso(T0 + (k + 1) * HOUR), date_deployed: deployed ? iso(T0 + (k + 2) * HOUR) : null, settings: { country: [{ value: 'MKD', label: 'North Macedonia' }] } });
  const assets = [asset('aForm1', 'survey', true, 1), asset('aForm2', 'survey', true, 2), asset('aBlock3', 'block', false, 3), ...Array.from({ length: 100 }, (_, k) => asset(`aDraft${k}`, 'survey', false, 10 + k))];
  const sub = (uid, k) => ({ _id: k, _uuid: `uuid-${uid}-${k}`, _submission_time: iso(T0 + (50 + k) * HOUR).replace('Z', ''), _submitted_by: k % 2 ? 'enumerator1' : null, _status: 'submitted_via_web', __version__: 'v1', _validation_status: k === 1 ? { uid: 'validation_status_approved', label: 'Approved' } : {}, _geolocation: [41.99, 21.43], _attachments: [], 'group_a/question_1': `Answer ${k}`, age: 20 + k });
  const subs = { aForm1: Array.from({ length: 130 }, (_, k) => sub('aForm1', k + 1)), aForm2: [] };
  const page = (all, path, req) => {
    const limit = Number(req.query.get('limit') || 100);
    const start = Number(req.query.get('start') || 0);
    const more = start + limit < all.length;
    return { json: { count: all.length, next: more ? `${ORIGIN}${path}?format=json&limit=${limit}&start=${start + limit}` : null, previous: null, results: all.slice(start, start + limit) } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/me/') return { json: { username: 'field_team', first_name: 'Field', last_name: 'Team', email: 'team@example.com' } };
    if (req.path === '/api/v2/assets/') return page(assets, req.path, req);
    const m = req.path.match(/^\/api\/v2\/assets\/(\w+)\/data\/$/);
    if (m && subs[m[1]]) return page(subs[m[1]], req.path, req);
    return { status: 404, json: { detail: 'Not found.' } };
  };
  return { handler, token: TOKEN, advance: () => subs.aForm2.push(sub('aForm2', 1)) };
};

module.exports = { createKoboApi, ORIGIN };
