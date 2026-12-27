'use strict';
// Recorded Mailcoach API for the tests, written by hand in the shape of
// Mailcoach's API documentation (www.mailcoach.app/api-documentation); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer token on https://<team>.mailcoach.app/api. Lists answer Laravel
// resource pages { data, links: { next }, meta }. Errors are { message };
// one 429 on the way.

const ORIGIN = 'https://acme.mailcoach.app';
const TOKEN = 'mctoken1';
const DAY = 86400000;
const iso = (t) => new Date(t).toISOString().replace('.000Z', '.000000Z');

const createMailcoachApi = () => {
  let calls = 0;
  const T0 = Date.now() - 20 * DAY;
  const stamp = { created_at: iso(T0), updated_at: iso(T0) };
  const lists = ['l1', 'l2'].map((uuid, k) => ({ uuid, name: `List ${k + 1}`, active_subscribers_count: 0, default_from_email: 'news@acme.example', default_from_name: 'Acme', default_reply_to_email: null, default_reply_to_name: null, campaigns_feed_enabled: false, requires_confirmation: true, allow_form_subscriptions: true, ...stamp }));
  const subscribers = [];
  const addSubscriber = (list, t) => subscribers.push({ uuid: `s${subscribers.length + 1}`, email_list_uuid: list, email: `p${subscribers.length + 1}@example.com`, first_name: 'Pat', last_name: 'Doe', status: 'subscribed', tags: ['vip'], extra_attributes: { plan: 'pro' }, subscribed_at: iso(t), unsubscribed_at: null, created_at: iso(t), updated_at: iso(t) });
  for (let k = 0; k < 40; k += 1) addSubscriber('l1', T0 + k * 60000);
  addSubscriber('l2', T0);
  const tags = [{ uuid: 't1', email_list_uuid: 'l1', name: 'vip', type: 'default', visible_in_preferences: false, subscriber_count: 40, ...stamp }];
  const campaigns = [{ uuid: 'c1', name: 'Launch', email_list_uuid: 'l1', segment_uuid: null, template_uuid: 'tp1', status: 'sent', subject: 'We are live', from_email: 'news@acme.example', from_name: 'Acme', sent_to_number_of_subscribers: 40, open_count: 30, unique_open_count: 25, open_rate: 62.5, click_count: 10, unique_click_count: 8, click_rate: 20, unsubscribe_count: 1, bounce_count: 0, scheduled_at: null, sent_at: iso(T0), ...stamp }];
  const templates = [{ uuid: 'tp1', name: 'Default', html: '<html></html>', ...stamp }];
  const page = (req, l, per = 15) => {
    const p = Number(req.query.get('page') || 1);
    const base = `${ORIGIN}${req.path}`;
    return { json: { data: l.slice((p - 1) * per, p * per), links: { first: `${base}?page=1`, last: null, prev: null, next: p * per < l.length ? `${base}?page=${p + 1}` : null }, meta: { current_page: p, per_page: per, total: l.length } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    if (req.path === '/api/user') return { json: { id: 1, email: 'pat@example.com', name: 'Pat Doe' } };
    if (req.path === '/api/email-lists') return page(req, lists);
    if (req.path === '/api/campaigns') return page(req, campaigns);
    if (req.path === '/api/templates') return page(req, templates);
    const m = /^\/api\/email-lists\/([^/]+)\/(subscribers|tags)$/.exec(req.path);
    if (m) return page(req, (m[2] === 'tags' ? tags : subscribers).filter((r) => r.email_list_uuid === m[1]));
    return { status: 404, json: { message: 'Not Found' } };
  };
  return { token: TOKEN, handler, advance: () => addSubscriber('l2', Date.now() - 1000) };
};

module.exports = { createMailcoachApi, ORIGIN };
