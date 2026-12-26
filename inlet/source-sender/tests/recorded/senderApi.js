'use strict';
// Recorded Sender API for the tests, written by hand in the shape of the Sender
// API v2 documentation (api.sender.net); NOT captured from a real account.
// Every name and number in it is made up.
//
// API access token (Authorization: Bearer <token>) on https://api.sender.net/v2.
// Lists take page and limit and answer { data, links: { first, last, prev,
// next }, meta: { current_page, last_page, per_page, total, ... } }. Errors are
// { message }; one 429.

const ORIGIN = 'https://api.sender.net';
const KEY = 'recorded_sender_token';

const createSenderApi = () => {
  let calls = 0;
  const lists = {
    subscribers: [],
    groups: [{ id: 'eZVD4w', title: 'Newsletter', recipient_count: 215, active_subscribers: 210, unsubscribed_count: 3, bounced_count: 2, phone_count: 0, active_phone_count: 0, account_id: 'aY1Pz', user_id: 'bQ9x', created: '2026-01-02 10:00:00', modified: '2026-01-10 10:00:00', is_recalculating_subscribers: false }],
    campaigns: [{ id: 'dwLZvm', subject: 'January news', title: 'January news', preheader: 'What is new', reply_to: 'hello@example.com', from: 'Example Co', language: 'en', status: 'SENT', last_action: 'SENT', editor: 'dragdrop', created: '2026-01-05 10:00:00', modified: '2026-01-06 10:00:00', schedule_time: null, sent_time: '2026-01-06 10:00:00', recipient_count: 210, sent_count: 210, send_to_all: false, opens: 97, clicks: 21, bounces_count: 2, campaign_groups: ['eZVD4w'], segments: [] }],
  };
  const add = (k) => lists.subscribers.push({ id: `sub${String(k).padStart(5, '0')}`, email: `reader${k}@example.com`, firstname: `Reader${k}`, lastname: 'Test', phone: null, phone_country: null, created: '2026-01-03 09:00:00', status: { email: k % 50 ? 'active' : 'unsubscribed', temail: 'active' }, bounced_at: null, unsubscribed_at: k % 50 ? null : '2026-01-09 09:00:00', location: 'LT', subscriber_tags: [{ id: 'eZVD4w', title: 'Newsletter' }], columns: [{ id: 'f1', title: 'Plan', value: 'pro' }] });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const list = lists[req.path.replace('/v2/', '')];
    if (!list) return { status: 404, json: { message: 'Not found' } };
    const size = Number(req.query.get('limit') || 10);
    const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(list.length / size));
    const url = (n) => `${ORIGIN}${req.path}?page=${n}`;
    return { json: { data: list.slice((p - 1) * size, p * size), links: { first: url(1), last: url(last), prev: p > 1 ? url(p - 1) : null, next: p < last ? url(p + 1) : null }, meta: { current_page: p, from: (p - 1) * size + 1, last_page: last, path: `${ORIGIN}${req.path}`, per_page: size, to: Math.min(p * size, list.length), total: list.length } } };
  };
  return { key: KEY, handler, advance: () => add(215) };
};

module.exports = { createSenderApi, ORIGIN };
