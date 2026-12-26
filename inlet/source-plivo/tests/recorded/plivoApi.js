'use strict';
// Recorded Plivo API for the tests, written by hand in the shape of Plivo's
// API reference (plivo.com/docs); NOT captured from a real account. Every
// name and number in it is made up.
//
// HTTP Basic auth (Auth ID, Auth Token) on https://api.plivo.com/v1/Account/<id>.
// Lists take limit (20 at most) and offset and answer { api_id, meta: { limit,
// offset, next, previous, total_count }, objects }. Message and call lists
// take message_time__gte / end_time__gte. Errors are { api_id, error }; one 429.

const ORIGIN = 'https://api.plivo.com';
const ID = 'MAODZKMDFJMJU3MTEYNG';
const TOKEN = 'plivo_recorded_token';

const createPlivoApi = () => {
  let calls = 0;
  const messages = [];
  const addMessage = (k, day = `2026-01-${String((k % 28) + 1).padStart(2, '0')}`) => messages.push({ message_uuid: `db3ce55a-7f1d-11e1-8ea7-1231380bc${String(k).padStart(3, '0')}`, from_number: '15550100001', to_number: `1555020${String(k).padStart(4, '0')}`, message_direction: 'outbound', message_state: 'delivered', message_type: 'sms', units: 1, total_amount: '0.00500', total_rate: '0.00500', error_code: '', message_time: `${day} 10:00:00+00:00` });
  for (let k = 0; k < 45; k += 1) addMessage(k);
  const callList = [{ call_uuid: 'eba53b9e-8fbd-45c1-9444-696d2172fbc8', from_number: '15550100001', to_number: '15550200009', call_direction: 'outbound', call_duration: 61, bill_duration: 61, total_amount: '0.01170', hangup_cause_name: 'Normal Hangup', hangup_source: 'Callee', initiation_time: '2026-02-02 09:00:00+00:00', answer_time: '2026-02-02 09:00:05+00:00', end_time: '2026-02-02 09:01:06+00:00' }];
  const numbers = [{ number: '15550100001', alias: 'Main', number_type: 'local', active: true, country: 'United States', region: 'California', monthly_rental_rate: '0.80000', application: '/v1/Account/MAODZKMDFJMJU3MTEYNG/Application/29986316244302815/', sms_enabled: true, voice_enabled: true, added_on: '2026-01-10' }];
  const apps = [{ app_id: '29986316244302815', app_name: 'Support line', answer_url: 'https://hooks.example.com/answer', message_url: 'https://hooks.example.com/sms', default_app: false, enabled: true, sub_account: null }];
  const after = (list, field, since) => (since ? list.filter((r) => r[field].slice(0, 19) >= since.replace('T', ' ').slice(0, 19)) : list);
  const page = (req, list) => {
    const limit = Number(req.query.get('limit') || 20);
    if (limit > 20) return { status: 400, json: { api_id: 'x', error: 'limit should be 20 or less' } };
    const off = Number(req.query.get('offset') || 0);
    return { json: { api_id: 'x', meta: { limit, offset: off, next: off + limit < list.length ? 'next' : null, previous: null, total_count: list.length }, objects: list.slice(off, off + limit) } };
  };
  const base = `/v1/Account/${ID}/`;
  const handler = (req) => {
    if (req.headers.authorization !== `Basic ${Buffer.from(`${ID}:${TOKEN}`).toString('base64')}`) return { status: 401, json: { api_id: 'x', error: 'Authentication credentials invalid' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { api_id: 'x', error: 'Too many requests' } };
    if (req.path === base) return { json: { account_type: 'standard', auth_id: ID, name: 'Acme Tea', cash_credits: '12.00000' } };
    if (req.path === `${base}Message/`) return page(req, after(messages, 'message_time', req.query.get('message_time__gte')));
    if (req.path === `${base}Call/`) return page(req, after(callList, 'end_time', req.query.get('end_time__gte')));
    if (req.path === `${base}Number/`) return page(req, numbers);
    if (req.path === `${base}Application/`) return page(req, apps);
    return { status: 404, json: { api_id: 'x', error: 'not found' } };
  };
  return { id: ID, token: TOKEN, handler, advance: () => addMessage(45, '2026-03-01') };
};

module.exports = { createPlivoApi, ORIGIN };
