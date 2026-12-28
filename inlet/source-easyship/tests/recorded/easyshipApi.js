'use strict';
// Recorded Easyship API for the tests, written by hand in the shape of
// Easyship's API reference (developers.easyship.com, version 2024-09); NOT
// captured from a real account. Every name in it is made up.
//
// Bearer token on https://public-api.easyship.com/2024-09. Lists answer
// { <kind>, meta: { pagination: { page, next, count } } } and take page and
// per_page (100 at most). Errors are { error: { code, message } }; one 429 on
// the way.

const ORIGIN = 'https://public-api.easyship.com';
const KEY = 'prod_recordedEasyshipToken';
const DAY = 86400000;

const createEasyshipApi = () => {
  let calls = 0;
  const T0 = Date.now() - 300 * DAY;
  const iso = (t) => new Date(t).toISOString();
  const shipments = [];
  const addShipment = (k) => shipments.push({ easyship_shipment_id: `ESUS${String(k).padStart(7, '0')}`, platform_order_number: `#${1000 + k}`, platform_name: 'Shopify', shipment_state: k === 2 ? 'cancelled' : 'created', label_state: 'generated', pickup_state: 'not_requested', delivery_state: k === 1 ? 'delivered' : 'in_transit_to_customer', warehouse_state: 'none', return: false, currency: 'USD', total_customs_value: 49.9, selected_courier: { id: 'c-ups', name: 'UPS Ground' }, rates: [{ courier_id: 'c-ups', total_charge: 12.34 }], tracking_page_url: `https://www.trackmyshipment.co/shipment-tracking/ESUS${k}`, trackings: [{ tracking_number: `1Z${k}`, leg_number: 1 }], destination_address: { city: 'Denver', country_alpha2: 'US' }, origin_address: { city: 'Austin', country_alpha2: 'US' }, parcels: [{ total_actual_weight: 1.2 }], order_created_at: iso(T0 + k * 3600000), label_paid_at: iso(T0 + k * 3600000 + 600000), created_at: iso(T0 + k * 3600000), updated_at: iso(T0 + DAY + k * 3600000) });
  for (let k = 1; k <= 210; k += 1) addShipment(k);
  const addresses = [{ id: 'adr-1', company_name: 'Recorded Shop', contact_name: 'Ana', contact_email: 'ship@example.com', contact_phone: '+15555550100', line_1: '1 Main St', line_2: null, city: 'Austin', state: 'TX', postal_code: '78701', country_alpha2: 'US', default_for: { pickup: true, billing: true, sender: true, return: false }, status: 'active', created_at: iso(T0), updated_at: iso(T0) }];
  const products = [{ id: 'prd-1', identifier: 'mug-01', name: 'Mug', sku: 'MUG-01', category: 'home_decor', hs_code: '691200', origin_country_alpha2: 'CN', contains_battery_pi966: false, contains_liquids: false, weight: 0.4, height: 10, length: 10, width: 10, declared_customs_value: 9.5, declared_currency: 'USD', created_at: iso(T0), updated_at: iso(T0) }];
  const page = (key, rows, q) => {
    const size = Math.min(Number(q.get('per_page') || 20), 100);
    const no = Number(q.get('page') || 1);
    const more = no * size < rows.length;
    return { json: { [key]: rows.slice((no - 1) * size, no * size), meta: { pagination: { page: no, next: more ? no + 1 : null, count: rows.length }, request_id: `req-${no}` } } };
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { error: { code: 'invalid_token', message: 'The access token is invalid' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { code: 'too_many_requests', message: 'Too many requests' } } };
    const key = req.path.replace('/2024-09/', '');
    const rows = { shipments, addresses, products }[key];
    return rows ? page(key, rows, req.query) : { status: 404, json: { error: { code: 'not_found', message: 'Not found' } } };
  };
  return { key: KEY, handler, advance: () => addShipment(211) };
};

module.exports = { createEasyshipApi, ORIGIN };
