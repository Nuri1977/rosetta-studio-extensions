'use strict';
// Recorded Knock API for the tests, written by hand in the shape of Knock's
// API reference (docs.knock.app/reference); NOT captured from a real account.
// Every name in it is made up.
//
// Bearer secret key on https://api.knock.app/v1. Lists answer
// { entries, page_info: { after, before, page_size } } and take after and
// page_size (50 at most). Errors are { code, message, status, type }; one 429
// on the way.

const ORIGIN = 'https://api.knock.app';
const KEY = 'sk_test_recordedknockkey';
const DAY = 86400000;

const createKnockApi = () => {
  let calls = 0;
  const T0 = Date.now() - 200 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const users = [];
  const addUser = (k) => users.push({ __typename: 'User', id: `user-${k}`, name: `User ${k}`, email: `user${k}@example.com`, phone_number: k === 1 ? '+15555550101' : null, avatar: null, timezone: 'Europe/Skopje', locale: 'en', created_at: iso(T0 + k * DAY), updated_at: iso(T0 + (k + 1) * DAY) });
  for (let k = 1; k <= 60; k += 1) addUser(k);
  const tenants = [{ __typename: 'Tenant', id: 'acme', name: 'Acme', settings: { branding: { primary_color: '#000000' } }, created_at: iso(T0), updated_at: iso(T0 + DAY) }];
  const messages = [1, 2, 3].map((k) => ({ __typename: 'Message', id: `2Fmsg${k}`, channel_id: 'chan-email', recipient: k === 3 ? { id: 'acme-room', collection: 'rooms' } : `user-${k}`, workflow: 'new-comment', tenant: k === 1 ? 'acme' : null, status: k === 2 ? 'delivered' : 'sent', engagement_statuses: k === 2 ? ['seen', 'read'] : ['unseen'], read_at: k === 2 ? iso(T0 + 11 * DAY) : null, seen_at: k === 2 ? iso(T0 + 10 * DAY) : null, archived_at: null, clicked_at: null, interacted_at: null, link_clicked_at: null, source: { __typename: 'WorkflowSource', key: 'new-comment', version_id: 'v-1', categories: [] }, data: { comment: `c${k}` }, inserted_at: iso(T0 + (9 + k) * DAY), updated_at: iso(T0 + (9 + k) * DAY) }));
  const page = (rows, q) => {
    const size = Math.min(Number(q.get('page_size') || 50), 50);
    const after = q.get('after');
    const start = after ? rows.findIndex((r) => r.id === after) + 1 : 0;
    const slice = rows.slice(start, start + size);
    const more = start + size < rows.length;
    return { json: { entries: slice, page_info: { __typename: 'PageInfo', after: more ? slice[slice.length - 1].id : null, before: start ? rows[start - 1].id : null, page_size: size } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { code: 'api_key_invalid', message: 'The API key provided is invalid', status: 401, type: 'authentication_error' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { code: 'rate_limited', message: 'Rate limit exceeded', status: 429, type: 'api_error' } };
    if (req.path === '/v1/users') return page(users, req.query);
    if (req.path === '/v1/tenants') return page(tenants, req.query);
    if (req.path === '/v1/messages') return page(messages, req.query);
    return { status: 404, json: { code: 'resource_missing', message: 'Not found', status: 404, type: 'invalid_request_error' } };
  };
  return { key: KEY, handler, advance: () => addUser(61) };
};

module.exports = { createKnockApi, ORIGIN };
