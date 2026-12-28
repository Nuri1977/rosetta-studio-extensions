'use strict';
// Recorded Vonage APIs for the tests, written by hand in the shape of the
// Vonage API documentation (developer.vonage.com); NOT captured from a real
// account. Every name in it is made up.
//
// rest.nexmo.com takes api_key and api_secret as parameters: get-balance is one
// object, /account/numbers { count, numbers } with size and index (from 1).
// api.nexmo.com takes basic auth: /v2/applications answers { page, total_pages,
// _embedded: { applications } }, subaccounts { _embedded: { subaccounts } },
// and /v2/reports/records { records, _links: { next } } between date_start and
// date_end. A refused login answers 401 { title, detail }.

const REST = 'https://rest.nexmo.com';
const API = 'https://api.nexmo.com';
const AUTH = `Basic ${Buffer.from('a1b2c3d4:VonSecret99').toString('base64')}`;
const vts = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, '+0000');
const bad = { status: 401, json: { type: 'https://developer.nexmo.com/api-errors#unauthorized', title: 'Unauthorized', detail: 'You did not provide correct credentials.' } };

const createVonageApi = (startMs) => {
  let calls = 0;
  const recs = [];
  const add = (k) => recs.push({ account_id: 'a1b2c3d4', message_id: `msg-${k}`, client_ref: null, direction: 'outbound', from: 'AcmeShop', to: '447700900000', network: '23410', network_name: 'O2', country: 'GB', country_name: 'United Kingdom', date_received: vts(startMs + k * 1800000), date_finalized: vts(startMs + k * 1800000 + 4000), latency: 4000, status: 'delivered', error_code: '0', error_code_description: 'Delivered', currency: 'EUR', total_price: '0.04100000' });
  for (let k = 0; k < 120; k += 1) add(k);
  const tick = () => { calls += 1; return calls === 3 ? { status: 429, headers: { 'retry-after': '1' }, json: { title: 'Too Many Requests' } } : null; };
  const rest = (req) => {
    if (req.query.get('api_key') !== 'a1b2c3d4' || req.query.get('api_secret') !== 'VonSecret99') return bad;
    const t = tick(); if (t) return t;
    if (req.path === '/account/get-balance') return { json: { value: 10.28, autoReload: false } };
    if (req.path === '/account/numbers') {
      const all = Array.from({ length: 103 }, (_, k) => ({ country: 'GB', msisdn: `4475${String(k).padStart(8, '0')}`, type: 'mobile-lvn', features: ['SMS', 'VOICE'], app_id: k % 2 ? 'app-1' : null, moHttpUrl: null, messagesCallbackType: 'app', messagesCallbackValue: 'app-1', voiceCallbackType: 'app', voiceCallbackValue: 'app-1' }));
      const size = Number(req.query.get('size') || 10); const index = Number(req.query.get('index') || 1);
      return { json: { count: all.length, numbers: all.slice((index - 1) * size, index * size) } };
    }
    return { status: 404, json: { 'error-code': '404', 'error-code-label': 'Not found' } };
  };
  const api = (req) => {
    if (req.headers.authorization !== AUTH) return bad;
    const t = tick(); if (t) return t;
    if (req.path === '/v2/applications') return { json: { page_size: 100, page: Number(req.query.get('page') || 1), total_items: 2, total_pages: 1, _embedded: { applications: [{ id: 'app-1', name: 'Shop alerts', capabilities: { messages: { webhooks: {} } }, privacy: { improve_ai: false } }, { id: 'app-2', name: 'IVR', capabilities: { voice: { webhooks: {} } }, privacy: { improve_ai: true } }] } } };
    if (req.path === '/accounts/a1b2c3d4/subaccounts') return { json: { _embedded: { primary_account: { api_key: 'a1b2c3d4', name: 'Acme' }, subaccounts: [{ api_key: 'sub11111', name: 'Acme EU', primary_account_api_key: 'a1b2c3d4', use_primary_account_balance: true, created_at: '2026-03-01T10:00:00.000Z', suspended: false, balance: null, credit_limit: null }] } } };
    if (req.path === '/v2/reports/records') {
      if (req.query.get('account_id') !== 'a1b2c3d4' || req.query.get('product') !== 'SMS') return { status: 400, json: { title: 'Bad request', detail: 'account_id and product are required' } };
      const from = Date.parse(req.query.get('date_start')); const to = Date.parse(req.query.get('date_end'));
      const rows = recs.filter((r) => { const d = Date.parse(r.date_received.replace('+0000', 'Z')); return d >= from && d < to; });
      const cur = Number(req.query.get('cursor') || 0);
      const next = cur + 25 < rows.length ? { next: { href: `${API}/v2/reports/records?${new URLSearchParams({ ...Object.fromEntries(req.query), cursor: String(cur + 25) })}` } } : {};
      return { json: { _links: { self: { href: req.path }, ...next }, request_status: 'SUCCESS', product: 'SMS', account_id: 'a1b2c3d4', records: rows.slice(cur, cur + 25) } };
    }
    return { status: 404, json: { title: 'Not found', detail: 'No such resource' } };
  };
  return { rest, api, advance: () => { for (let k = 120; k < 123; k += 1) add(k); } };
};

module.exports = { createVonageApi, REST, API };
