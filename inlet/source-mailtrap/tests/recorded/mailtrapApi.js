'use strict';
// Recorded Mailtrap API for the tests, written by hand in the shape of
// Mailtrap's API reference (api-docs.mailtrap.io); NOT captured from a real
// account. Every name and number in it is made up.
//
// API token (Authorization: Bearer <token>) on https://mailtrap.io/api. The
// account lists answer bare JSON arrays (sending domains: { data }); an inbox's
// messages come 30 at a time, older ones after last_id. Errors are { error } or
// { errors }; one 429.

const ORIGIN = 'https://mailtrap.io';
const TOKEN = 'recorded_mailtrap_token';
const ACCOUNT = '1100';

const createMailtrapApi = () => {
  let calls = 0;
  const inbox = (id, name, count) => ({ id, name, project_id: 7, username: `u${id}`, status: 'active', email_username: `a1b2-${id}`, email_domain: 'inbox.mailtrap.io', domain: 'sandbox.smtp.mailtrap.io', max_size: 50, emails_count: count, emails_unread_count: 0, sent_messages_count: count, forwarded_messages_count: 0, last_message_sent_at: '2026-01-06T10:00:00.000Z', used: false, max_message_size: 5242880 });
  const inboxes = [inbox(201, 'Staging', 65), inbox(202, 'QA', 1)];
  const messages = { 201: [], 202: [] };
  const add = (box, k) => messages[box].unshift({ id: 5000 + box * 1000 + k, inbox_id: box, subject: `Welcome ${k}`, from_email: 'app@example.com', from_name: 'App', to_email: `user${k}@example.com`, to_name: '', email_size: 2048, is_read: false, sent_at: '2026-01-06T10:00:00.000Z', created_at: '2026-01-06T10:00:00.000Z', human_size: '2 KB', smtp_information: { ok: true } });
  for (let k = 0; k < 65; k += 1) add(201, k);
  add(202, 0);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return { status: 401, json: { error: 'Incorrect API token' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: 'Rate limit exceeded' } };
    if (req.path === '/api/accounts') return { json: [{ id: 1100, name: 'Acme', access_levels: [100] }] };
    const m = req.path.match(/^\/api\/accounts\/(\d+)\/(.*)$/);
    if (!m || m[1] !== ACCOUNT) return { status: 403, json: { errors: 'Access forbidden' } };
    if (m[2] === 'projects') return { json: [{ id: 7, name: 'Main', share_links: { admin: null }, inboxes: inboxes.map((i) => ({ id: i.id, name: i.name })), permissions: { can_read: true } }] };
    if (m[2] === 'inboxes') return { json: inboxes };
    if (m[2] === 'sending_domains') return { json: { data: [{ id: 31, domain_name: 'mail.example.com', demo: false, compliance_status: 'compliant', dns_verified: true, dns_verified_at: '2026-01-02T10:00:00.000Z', open_tracking_enabled: true, click_tracking_enabled: false, dns_records: [{ type: 'TXT', status: 'pass' }] }] } };
    const mm = m[2].match(/^inboxes\/(\d+)\/messages$/);
    if (mm && messages[mm[1]]) {
      const list = messages[mm[1]];
      const last = req.query.get('last_id');
      const from = last ? list.findIndex((x) => String(x.id) === last) + 1 : 0;
      return { json: list.slice(from, from + 30) };
    }
    return { status: 404, json: { error: 'Not Found' } };
  };
  return { token: TOKEN, account: ACCOUNT, handler, advance: () => add(201, 65) };
};

module.exports = { createMailtrapApi, ORIGIN };
