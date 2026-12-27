'use strict';
// Recorded Mailu REST API (v1) for the tests, written by hand in the shape of
// Mailu's API documentation (mailu.io, the API's own Swagger page); NOT
// captured from a real server. Every name in it is made up.
//
// "Authorization: Bearer <API_TOKEN>" on <server>/api/v1. Every list answers a
// plain JSON array, unpaged. Errors are { message }; one 429 on the way.

const ORIGIN = 'https://mail.example.com';
const KEY = 'mailu_recorded_token';

const createMailuApi = () => {
  let calls = 0;
  const domains = [{ name: 'acme.example', comment: 'Main', max_users: -1, max_aliases: -1, max_quota_bytes: 0, signup_enabled: false, alternatives: ['acme.test'] }];
  const users = [];
  const add = (k) => users.push({ email: `user${k}@acme.example`, displayed_name: `User ${k}`, comment: '', enabled: k % 10 !== 9, global_admin: k === 0, quota_bytes: 1000000000, quota_bytes_used: k * 1000, enable_imap: true, enable_pop: false, allow_spoofing: false, forward_enabled: k === 1, forward_destination: k === 1 ? ['ext@other.example'] : [], forward_keep: true, reply_enabled: false, spam_enabled: true, spam_mark_as_read: true, spam_threshold: 80, change_pw_next_login: false });
  for (let k = 0; k < 25; k += 1) add(k);
  const aliases = [{ email: 'info@acme.example', destination: ['user0@acme.example', 'user1@acme.example'], wildcard: false, comment: '' }];
  const alternatives = [{ name: 'acme.test', domain: 'acme.example' }];
  const relays = [{ name: 'relay.example', smtp: 'smtp.relay.example:587', comment: '' }];
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Authorization required' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const rows = { '/api/v1/domain': domains, '/api/v1/user': users, '/api/v1/alias': aliases, '/api/v1/alternative': alternatives, '/api/v1/relay': relays }[req.path];
    if (rows) return { json: rows };
    return { status: 404, json: { message: 'Not found' } };
  };
  return { key: KEY, handler, advance: () => { add(25); users[2].quota_bytes_used = 5000000; } };
};

module.exports = { createMailuApi, ORIGIN };
