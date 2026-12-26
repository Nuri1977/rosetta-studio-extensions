'use strict';
// Recorded MailerSend API for the tests, written by hand in the shape of
// MailerSend's API reference (developers.mailersend.com); NOT captured from a
// real account. Every name and number in it is made up.
//
// API token (Authorization: Bearer <token>) on https://api.mailersend.com/v1.
// Lists take page and limit (up to 100) and answer { data, links: { first,
// last, prev, next }, meta: { current_page, last_page, per_page, total } }.
// Errors are { message, errors }; one 429.

const ORIGIN = 'https://api.mailersend.com';
const TOKEN = 'mlsn.recorded_token';

const createMailerSendApi = () => {
  let calls = 0;
  const lists = {
    domains: [{ id: '7nxe3yjmeq28vp0k', name: 'mail.example.com', dkim: true, spf: true, tracking: false, is_verified: true, is_cname_verified: false, is_dns_active: true, is_cname_active: false, is_tracking_allowed: false, has_not_queued_messages: false, not_queued_messages_count: 0, domain_settings: { send_paused: false, track_clicks: true }, created_at: '2026-01-02T10:00:00.000000Z', updated_at: '2026-01-02T10:00:00.000000Z' }],
    messages: [],
    templates: [{ id: 'z86org8d1n0gew13', name: 'Welcome', type: 'html', image_path: 'https://app.mailersend.com/images/z86.png', created_at: '2026-01-03T10:00:00.000000Z' }, { id: 'vywj2lpxo1rg7oqz', name: 'Receipt', type: 'drag_drop', image_path: null, created_at: '2026-01-04T10:00:00.000000Z' }],
    recipients: [{ id: '64a3fb8d10ec3b6c97ff4a50', email: 'ana@example.com', created_at: '2026-01-05T10:00:00.000000Z', updated_at: '2026-01-05T10:00:00.000000Z', deleted_at: '' }, { id: '64a3fb8d10ec3b6c97ff4a51', email: 'ben@example.com', created_at: '2026-01-05T11:00:00.000000Z', updated_at: '2026-01-05T11:00:00.000000Z', deleted_at: '' }],
  };
  const add = (k) => lists.messages.push({ id: `61e01f471053b349a5478${String(k).padStart(3, '0')}`, created_at: '2026-01-06T10:00:00.000000Z', updated_at: '2026-01-06T10:00:01.000000Z' });
  for (let k = 0; k < 215; k += 1) add(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { message: 'Unauthenticated.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too Many Attempts.' } };
    const name = req.path.replace('/v1/', '');
    const list = lists[name];
    if (!list) return { status: 404, json: { message: 'Not found.' } };
    const size = Number(req.query.get('limit') || 25);
    const p = Number(req.query.get('page') || 1);
    const last = Math.max(1, Math.ceil(list.length / size));
    const at = (n) => `${ORIGIN}/v1/${name}?page=${n}&limit=${size}`;
    return { json: { data: list.slice((p - 1) * size, p * size), links: { first: at(1), last: at(last), prev: p > 1 ? at(p - 1) : null, next: p < last ? at(p + 1) : null }, meta: { current_page: p, last_page: last, per_page: size, total: list.length } } };
  };
  return { token: TOKEN, handler, advance: () => add(215) };
};

module.exports = { createMailerSendApi, ORIGIN };
