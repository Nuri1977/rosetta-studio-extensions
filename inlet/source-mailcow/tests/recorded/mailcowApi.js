'use strict';
// Recorded mailcow API for the tests, written by hand in the shape of
// mailcow's API documentation (the Swagger page at /api on every server and
// docs.mailcow.email); NOT captured from a real server. Every domain and
// mailbox in it is made up.
//
// X-API-Key header. GET /api/v1/get/<thing>/all answers a plain array, or {}
// when there is nothing. Logins are seconds, 0 for never; created and
// modified are "YYYY-MM-DD hh:mm:ss" in the server's time zone.

const ORIGIN = 'https://mail.example.com';
const KEY = 'MAILCOW-RECORDED-KEY';

const createMailcowApi = () => {
  let calls = 0;
  const at = { created: '2026-01-05 10:00:00', modified: '2026-12-20 10:00:00' };
  const domains = [{ domain_name: 'example.com', description: 'Main', active: 1, active_int: 1, backupmx: 0, backupmx_int: 0, relay_all_recipients: 0, relayhost: '0', aliases_in_domain: 2, mboxes_in_domain: 2, max_num_aliases_for_domain: 400, max_num_mboxes_for_domain: 10, def_quota_for_mbox: 3221225472, max_quota_for_mbox: 10737418240, max_quota_for_domain: 107374182400, quota_used_in_domain: '1048576', bytes_total: 1048576, msgs_total: 120, tags: [], ...at }];
  const mbox = (local, name, imap) => ({ username: `${local}@example.com`, domain: 'example.com', local_part: local, name, active: 1, active_int: 1, quota: 3221225472, quota_used: 524288, percent_in_use: 0.02, messages: 60, spam_aliases: 0, percent_class: 'success', last_imap_login: imap, last_smtp_login: 0, last_pop3_login: 0, tags: ['staff'], attributes: { force_pw_update: '0' }, ...at });
  const mailboxes = [mbox('ana', 'Ana', 1766224800), mbox('bo', 'Bo', 0)];
  const aliases = [{ id: 1, address: 'info@example.com', goto: 'ana@example.com', domain: 'example.com', active: 1, active_int: 1, is_catch_all: 0, sogo_visible: 1, private_comment: null, public_comment: null, ...at }, { id: 2, address: '@example.com', goto: 'bo@example.com', domain: 'example.com', active: 1, is_catch_all: 1, sogo_visible: 0, private_comment: 'catch-all', public_comment: null, ...at }];
  const resources = [{ name: 'room1@example.com', local_part: 'room1', domain: 'example.com', kind: 'location', description: 'Meeting room', multiple_bookings: 0, active: 1 }];
  const admins = [{ username: 'mailadmin', active: 1, tfa_active: 1, selected_domains: ['example.com'], unselected_domains: [], ...at }];
  const relayhosts = [];
  const handler = (req) => {
    if (req.headers['x-api-key'] !== KEY) return { status: 401, json: { type: 'error', msg: 'authentication failed' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { type: 'error', msg: 'too many requests' } };
    if (req.path === '/api/v1/get/status/version') return { json: { version: '2026-11' } };
    const lists = { domain: domains, mailbox: mailboxes, alias: aliases, resource: resources, 'domain-admin': admins, relayhost: relayhosts };
    const m = req.path.match(/^\/api\/v1\/get\/([\w-]+)\/all$/);
    if (m && lists[m[1]]) return { json: lists[m[1]].length ? lists[m[1]] : {} };
    return { status: 404, json: { type: 'error', msg: 'route not found' } };
  };
  const advance = () => { mailboxes.push(mbox('cem', 'Cem', 1766311200)); mailboxes[1].last_imap_login = 1766311200; aliases.push({ ...aliases[0], id: 3, address: 'sales@example.com' }); };
  return { handler, key: KEY, advance };
};

module.exports = { createMailcowApi, ORIGIN };
