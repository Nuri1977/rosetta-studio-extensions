'use strict';
// Recorded Emma API for the tests, written by hand in the shape of Emma's API
// documentation (api.myemma.com); NOT captured from a real account. Every name
// in it is made up.
//
// HTTP basic sign-in (public key, private key) on api.e2ma.net/<account id>.
// Lists answer a plain array and take start and end (end not included; at
// most 500 at a time). Times look like "@D:2026-01-01T10:00:00". Errors are
// { error }; one 403 "Rate Limit Exceeded" is how Emma answers too many calls,
// so the recorded rate limit here is a 429.

const ORIGIN = 'https://api.e2ma.net';
const ACCOUNT = '1746';
const PUB = 'emma_pub';
const PRIV = 'emma_recorded_private';
const AUTH = `Basic ${Buffer.from(`${PUB}:${PRIV}`).toString('base64')}`;
const d = (t) => `@D:${new Date(t).toISOString().slice(0, 19)}`;
const T0 = Date.UTC(2026, 0, 1);

const createEmmaApi = () => {
  let calls = 0;
  const data = { members: [], groups: [], mailings: [], fields: [] };
  const addMember = (k) => data.members.push({ member_id: 2000 + k, account_id: Number(ACCOUNT), email: `member${k}@example.com`, status: k % 9 ? 'active' : 'opt-out', member_status_id: k % 9 ? 'a' : 'o', confirmed_opt_in: null, plaintext_preferred: false, email_error: null, bounce_count: k % 20 === 0 ? 1 : 0, sms: null, fields: { first_name: 'Member', last_name: `${k}` }, member_since: d(T0 + k * 60000), last_modified_at: k % 5 ? null : d(T0 + k * 120000), deleted_at: null });
  for (let k = 0; k < 1150; k += 1) addMember(k);
  data.groups = [1, 2, 3].map((k) => ({ member_group_id: 150 + k, account_id: Number(ACCOUNT), group_name: `Group ${k}`, group_type: k === 3 ? 't' : 'g', active_count: k * 100, error_count: 0, optout_count: k, deleted_at: null }));
  data.mailings = [1, 2, 3, 4].map((k) => ({ mailing_id: 800 + k, name: `Newsletter ${k}`, subject: `News ${k}`, mailing_type: 'm', mailing_status: k === 4 ? 'p' : 'c', sender: 'News Team', recipient_count: k * 250, parent_mailing_id: null, send_at: null, send_started: k === 4 ? null : d(T0 + k * 86400000), send_finished: k === 4 ? null : d(T0 + k * 86400000 + 600000), archived_ts: null, plaintext_only: false }));
  data.fields = ['first_name', 'last_name', 'city'].map((s, k) => ({ field_id: 10 + k, shortcut_name: s, display_name: s.replace('_', ' '), field_type: 'text', widget_type: 'text', column_order: k + 1, account_id: Number(ACCOUNT), deleted_at: null }));
  const handler = (req) => {
    if (req.headers.authorization !== AUTH) return { status: 401, json: { error: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: 'Rate Limit Exceeded' } };
    const name = req.path.replace(`/${ACCOUNT}/`, '');
    if (!data[name]) return { status: 404, json: { error: 'Not found' } };
    const start = Number(req.query.get('start') || 0);
    const end = Math.min(Number(req.query.get('end') || start + 500), start + 500);
    return { json: data[name].slice(start, end) };
  };
  return { account: ACCOUNT, pub: PUB, key: PRIV, handler, advance: () => { addMember(1150); data.members[3].fields.last_name = '3, renamed'; } };
};

module.exports = { createEmmaApi, ORIGIN };
