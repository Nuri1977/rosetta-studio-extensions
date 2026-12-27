'use strict';
// Recorded Wootric answers for the tests, written by hand in the shape of
// Wootric's API documentation (docs.wootric.com/api); NOT captured from a real
// account. Every name in it is made up.
//
// POST /oauth/token trades client_id and client_secret (client credentials)
// for a bearer token. Lists are bare lists, page with page (to 30) and
// per_page (to 50), and take created[gte] / created[lt] as Unix seconds and
// sort_order. Errors are { error, error_description }; one 429 on the way.

const ORIGIN = 'https://api.wootric.com';
const ID = 'wootric_id';
const SECRET = 'wootric_secret';
const TOKEN = 'wootric_access';
const T0 = Date.UTC(2025, 6, 1);
const H = 3600000;
const iso = (t) => new Date(t).toISOString();

const createWootricApi = () => {
  let calls = 0;
  const users = [];
  for (let k = 1; k <= 80; k += 1) users.push({ id: k, email: `user${k}@co.example`, external_id: `ext-${k}`, external_created_at: Math.floor((T0 - 30 * 24 * H) / 1000), last_surveyed: iso(T0 + k * 72 * H), page_views_count: k, properties: { plan: k % 2 ? 'pro' : 'free' }, created_at: iso(T0 + k * 72 * H), updated_at: iso(T0 + k * 72 * H) });
  const response = (k) => ({ id: 1000 + k, end_user_id: 1 + (k % 80), survey_id: 7, score: k % 11, text: k % 3 ? 'Good tool' : null, completed: true, excluded_from_calculations: false, origin_url: 'https://app.co.example/', ip_address: '192.0.2.1', tags: k % 4 ? [] : ['PRICE'], end_user_properties: { plan: 'pro' }, created_at: iso(T0 + k * 10 * H), updated_at: iso(T0 + k * 10 * H) });
  const responses = [];
  for (let k = 1; k <= 120; k += 1) responses.push(response(k));
  const declines = [];
  for (let k = 1; k <= 10; k += 1) declines.push({ id: 5000 + k, end_user_id: k, survey_id: 7, origin_url: 'https://app.co.example/', created_at: iso(T0 + k * 100 * H), updated_at: iso(T0 + k * 100 * H) });
  const list = (rows, q) => {
    const gte = Number(q.get('created[gte]') || 0) * 1000;
    const lt = q.get('created[lt]') ? Number(q.get('created[lt]')) * 1000 : Infinity;
    const per = Math.min(Number(q.get('per_page') || 25), 50);
    const n = Number(q.get('page') || 1);
    if (n > 30) return { status: 400, json: { error: 'page must be 30 or less' } };
    const kept = rows.filter((r) => Date.parse(r.created_at) >= gte && Date.parse(r.created_at) < lt);
    if (q.get('sort_order') !== 'asc') kept.reverse();
    return { json: kept.slice((n - 1) * per, n * per) };
  };
  const handler = (req) => {
    if (req.path === '/oauth/token') {
      if (req.method !== 'POST' || req.body.grant_type !== 'client_credentials' || req.body.client_id !== ID || req.body.client_secret !== SECRET) return { status: 401, json: { error: 'invalid_client', error_description: 'Client authentication failed' } };
      return { json: { access_token: TOKEN, token_type: 'bearer', expires_in: 7200, scope: 'public' } };
    }
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'invalid_token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Too many requests' } };
    const rows = { '/v1/end_users': users, '/v1/responses': responses, '/v1/declines': declines }[req.path];
    return rows ? list(rows, req.query) : { status: 404, json: { error: 'Not found' } };
  };
  const advance = () => {
    responses.push(response(200));
    responses[119].text = 'Edited later';
  };
  return { id: ID, secret: SECRET, handler, advance };
};

module.exports = { createWootricApi, ORIGIN };
