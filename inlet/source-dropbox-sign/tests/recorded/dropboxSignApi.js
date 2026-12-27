'use strict';
// Recorded Dropbox Sign API v3 for the tests, written by hand in the shape of
// Dropbox Sign's API documentation; NOT captured from a real account. Every
// signer in it is made up.
//
// Basic sign-in with the API key as user name and no password. Lists take page
// (from 1) and page_size (100 at most) and carry list_info { page, num_pages,
// num_results, page_size }; times are Unix seconds; errors are
// { error: { error_msg, error_name } }.

const ORIGIN = 'https://api.hellosign.com';
const KEY = 'dbs_recorded_key';
const T0 = Date.parse('2026-09-01T00:00:00Z') / 1000;

const createDropboxSignApi = () => {
  let calls = 0;
  const accounts = [];
  const sig = (k, j, status) => ({ signature_id: `sig${k}-${j}`, signer_email_address: `signer${k}.${j}@example.com`, signer_name: `Signer ${k}.${j}`, signer_role: j === 1 ? 'Client' : 'Witness', order: j - 1, status_code: status, decline_reason: status === 'declined' ? 'Wrong terms' : null, signed_at: status === 'signed' ? T0 + k * 3600 + j : null, last_viewed_at: T0 + k * 3600, last_reminded_at: null, has_pin: false, has_sms_auth: false });
  const req = (k, status = 'signed') => ({ signature_request_id: `sr${String(k).padStart(4, '0')}`, title: `Contract ${k}`, subject: `Contract ${k}`, message: 'Please sign', requester_email_address: 'owner@example.com', is_complete: status === 'signed', is_declined: status === 'declined', has_error: false, test_mode: false, created_at: T0 + k * 3600, expires_at: null, cc_email_addresses: [], metadata: { deal: String(k) }, custom_fields: [], template_ids: k % 2 ? ['tpl1'] : null, details_url: `https://app.hellosign.com/home/manage?guid=sr${k}`, signatures: (k % 3 ? [1] : [1, 2]).map((j) => sig(k, j, status)) });
  const requests = Array.from({ length: 230 }, (_, i) => req(i + 1, i === 229 ? 'awaiting_signature' : 'signed'));
  const templates = [1, 2].map((k) => ({ template_id: `tpl${k}`, title: `NDA ${k}`, message: '', updated_at: T0 + k, is_creator: true, can_edit: true, is_locked: false, is_embedded: false, signer_roles: [{ name: 'Client', order: 0 }], cc_roles: [], metadata: {}, accounts: [{ account_id: 'acc1', email_address: 'owner@example.com' }] }));
  const jobs = [{ bulk_send_job_id: 'bsj1', total: 40, is_creator: true, created_at: T0 + 99 }];
  const handler = (r) => {
    if (r.headers.authorization !== `Basic ${Buffer.from(`${KEY}:`).toString('base64')}`) return { status: 401, json: { error: { error_msg: 'Unauthorized api key', error_name: 'unauthorized' } } };
    calls += 1;
    if (calls === 3) return { status: 503, headers: { 'retry-after': '1' }, json: { error: { error_msg: 'Service unavailable', error_name: 'service_unavailable' } } };
    const size = Math.min(Number(r.query.get('page_size') || 20), 100);
    const page = Number(r.query.get('page') || 1);
    const list = (rows, field) => ({ json: { [field]: rows.slice((page - 1) * size, page * size), list_info: { page, num_pages: Math.max(1, Math.ceil(rows.length / size)), num_results: rows.length, page_size: size } } });
    switch (r.path) {
      case '/v3/account': return { json: { account: { account_id: 'acc1', email_address: 'owner@example.com', is_locked: false } } };
      case '/v3/signature_request/list': accounts.push(r.query.get('account_id')); return list([...requests].reverse(), 'signature_requests');
      case '/v3/template/list': return list(templates, 'templates');
      case '/v3/bulk_send_job/list': return list(jobs, 'bulk_send_jobs');
      default: return { status: 404, json: { error: { error_msg: 'Not found', error_name: 'not_found' } } };
    }
  };
  const advance = () => { requests[229] = req(230, 'declined'); requests.push(req(231, 'awaiting_signature')); jobs.push({ bulk_send_job_id: 'bsj2', total: 5, is_creator: true, created_at: T0 + 999 }); };
  return { handler, key: KEY, advance, accounts };
};

module.exports = { createDropboxSignApi, ORIGIN };
