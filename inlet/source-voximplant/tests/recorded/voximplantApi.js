'use strict';
// Recorded Voximplant HTTP API for the tests, written by hand in the shape of
// the Voximplant API documentation (voximplant.com/docs/references/httpapi);
// NOT captured from a real account. Every name in it is made up.
//
// Every method is /platform_api/<Method>/ with account_id and api_key as
// parameters. Answers are { result, total_count, count }; lists take count (at
// most 1000) and offset; history methods need from_date and to_date as
// "YYYY-MM-DD hh:mm:ss" in UTC. A refused key is HTTP 200 with
// { error: { msg, code } }.

const ORIGIN = 'https://api.voximplant.com';
const ts = (m) => new Date(Date.UTC(2026, 4, 1) + m * 60000).toISOString().replace('T', ' ').slice(0, 19);

const createVoximplantApi = () => {
  let calls = 0;
  const sessions = []; const tx = [];
  const add = (k) => sessions.push({ call_session_history_id: 900000 + k, account_id: 4112, application_id: 1, user_id: null, rule_name: 'inbound', start_date: ts(k * 13), duration: 40 + (k % 9), initiator_address: '+15550100', media_server_address: '69.167.178.6', finish_reason: 'Normal termination', log_file_url: `https://storage.example.invalid/log/${k}`, calls: [{ call_id: k, cost: 0.012, duration: 40, incoming: true, remote_number: '+15550100' }], records: [], other_resource_usage: [] });
  for (let k = 0; k < 1250; k += 1) add(k);
  for (let k = 0; k < 6; k += 1) tx.push({ transaction_id: 70 + k, account_id: 4112, performed_at: ts(k * 1440), amount: k === 0 ? 100 : -1.5, currency: 'USD', transaction_type: k === 0 ? 'money_added' : 'phone_number_charge', transaction_description: k === 0 ? 'Top up' : 'Number rent' });
  const range = (all, field, req) => {
    const from = req.query.get('from_date'); const to = req.query.get('to_date');
    if (!/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(from || '') || !/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(to || '')) return null;
    return all.filter((r) => r[field] >= from && r[field] <= to);
  };
  const page = (rows, req) => { const c = Math.min(Number(req.query.get('count') || 20), 1000); const o = Number(req.query.get('offset') || 0); const result = rows.slice(o, o + c); return { json: { result, total_count: rows.length, count: result.length } }; };
  const handler = (req) => {
    if (req.query.get('account_id') !== '4112' || req.query.get('api_key') !== 'vox-key-1') return { json: { error: { msg: 'Authorization failed', code: 100 } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { msg: 'Too many requests', code: 429 } } };
    const p = req.path.replace('/platform_api', '');
    if (p === '/GetAccountInfo/') return { json: { result: { account_id: 4112, account_name: 'acme-voice', account_email: 'ops@acme.example', balance: 87.5, currency: 'USD', frozen: false, active: true, created: '2025-11-02 09:00:00' }, api_address: 'https://api.voximplant.com/platform_api/' } };
    if (p === '/GetApplications/') return page([{ application_id: 1, application_name: 'support.acme-voice.voximplant.com', secure_record_storage: true, modified: ts(0) }, { application_id: 2, application_name: 'sales.acme-voice.voximplant.com', secure_record_storage: false, modified: ts(5) }], req);
    if (p === '/GetUsers/') {
      const app = Number(req.query.get('application_id'));
      if (!app) return { json: { error: { msg: 'application_id or application_name is required', code: 10 } } };
      return page([1, 2].map((k) => ({ user_id: app * 10 + k, user_name: `agent${app}${k}`, user_display_name: `Agent ${app}.${k}`, user_active: true, frozen: false, balance: 0, created: ts(k), modified: ts(k + 1) })), req);
    }
    if (p === '/GetPhoneNumbers/') return page([{ phone_id: 501, phone_number: '15550100', phone_country_code: 'US', phone_price: 1, phone_purchase_date: ts(0), phone_next_renewal: '2026-06-01', deactivated: false, can_be_used: true, is_sms_supported: true, application_id: 1, application_name: 'support.acme-voice.voximplant.com' }], req);
    if (p === '/GetCallHistory/') { const r = range(sessions, 'start_date', req); return r ? page(r, req) : { json: { error: { msg: 'from_date and to_date are required', code: 10 } } }; }
    if (p === '/GetTransactionHistory/') { const r = range(tx, 'performed_at', req); return r ? page(r, req) : { json: { error: { msg: 'from_date and to_date are required', code: 10 } } }; }
    return { status: 404, json: { error: { msg: 'Unknown method', code: 1 } } };
  };
  return { handler, advance: () => { for (let k = 1250; k < 1254; k += 1) add(k); } };
};

module.exports = { createVoximplantApi, ORIGIN };
