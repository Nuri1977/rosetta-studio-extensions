'use strict';
// Recorded Telnyx API v2 for the tests, written by hand in the shape of
// Telnyx's API reference (developers.telnyx.com); NOT captured from a real
// account. Every name and number in it is made up.
//
// API key (Authorization: Bearer <key>) on https://api.telnyx.com/v2. Lists
// take page[number] and page[size] and answer { data, meta: { page_number,
// page_size, total_pages, total_results } }. Errors are { errors: [{ code,
// title, detail }] }; one 429.

const ORIGIN = 'https://api.telnyx.com';
const KEY = 'KEY_recorded_telnyx';

const createTelnyxApi = () => {
  let calls = 0;
  const lists = { phone_numbers: [], messaging_profiles: [{ id: '40017f8e-49bd-4f16-9e3d-ef103f916228', record_type: 'messaging_profile', name: 'Support', enabled: true, webhook_url: 'https://hooks.example.com/sms', whitelisted_destinations: ['US'], number_pool_settings: null, created_at: '2026-01-04T10:00:00.000Z', updated_at: '2026-01-04T10:00:00.000Z' }], connections: [{ id: '1293384261075731499', record_type: 'credential_connection', connection_name: 'Office PBX', active: true, anchorsite_override: 'Latency', outbound_voice_profile_id: '1293384261075731461', tags: [], created_at: '2026-01-05T10:00:00.000Z', updated_at: '2026-01-06T10:00:00.000Z' }], number_orders: [{ id: '12ade33a-21c0-473b-b055-b3c836e1c292', record_type: 'number_order', status: 'success', phone_numbers_count: 1, phone_numbers: [{ phone_number: '+15550100000', status: 'success' }], connection_id: '1293384261075731499', messaging_profile_id: null, customer_reference: 'first', requirements_met: true, created_at: '2026-01-07T10:00:00.000Z', updated_at: '2026-01-07T10:01:00.000Z' }] };
  const addNumber = (k) => lists.phone_numbers.push({ id: `1293384261075${String(731600 + k)}`, record_type: 'phone_number', phone_number: `+1555010${String(k).padStart(4, '0')}`, status: 'active', phone_number_type: 'local', connection_id: '1293384261075731499', connection_name: 'Office PBX', messaging_profile_id: k % 2 ? '40017f8e-49bd-4f16-9e3d-ef103f916228' : null, billing_group_id: null, emergency_enabled: false, tags: ['office'], purchased_at: '2026-01-07T10:01:00Z', created_at: '2026-01-07T10:01:00.000Z', updated_at: '2026-02-07T10:01:00.000Z' });
  for (let k = 0; k < 520; k += 1) addNumber(k);
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { errors: [{ code: '10009', title: 'Authentication failed', detail: 'The API key looks malformed. Check that you copied it correctly.' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ code: '10011', title: 'Too many requests', detail: 'Slow down.' }] } };
    const list = lists[req.path.replace('/v2/', '')];
    if (!list) return { status: 404, json: { errors: [{ code: '10005', title: 'Resource not found', detail: 'Not found' }] } };
    const size = Number(req.query.get('page[size]') || 20);
    const p = Number(req.query.get('page[number]') || 1);
    return { json: { data: list.slice((p - 1) * size, p * size), meta: { page_number: p, page_size: size, total_pages: Math.max(1, Math.ceil(list.length / size)), total_results: list.length } } };
  };
  return { key: KEY, handler, advance: () => addNumber(520) };
};

module.exports = { createTelnyxApi, ORIGIN };
