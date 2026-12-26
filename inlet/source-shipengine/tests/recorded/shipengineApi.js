'use strict';
// Recorded ShipEngine REST API (v1) for the tests, written by hand in the
// shape of ShipEngine's API reference (shipengine.com/docs); NOT captured from
// a real account. Every name in it is made up.
//
// API-Key header on https://api.shipengine.com/v1. Shipments and labels answer
// { <name>: [...], total, page, pages, links } and take page, page_size,
// sort_by, sort_dir and modified_at_start (shipments) or created_at_start
// (labels). Carriers and warehouses answer one list. Errors are
// { errors: [{ message }] }; one 429.

const ORIGIN = 'https://api.shipengine.com';
const KEY = 'TEST_recorded_key';
const HOUR = 3600000;
const iso = (t) => new Date(t).toISOString();

const createShipEngineApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const shipments = [];
  const addShipment = (k) => shipments.push({ shipment_id: `se-${1000 + k}`, carrier_id: 'se-1', service_code: 'usps_priority_mail', shipment_status: k % 5 ? 'label_purchased' : 'pending', external_order_id: `ORD-${k}`, external_shipment_id: null, ship_date: '2026-11-02T00:00:00Z', warehouse_id: 'se-77', ship_to: { name: 'Sam Buyer', city_locality: 'Austin', country_code: 'US' }, packages: [{ weight: { value: 2, unit: 'pound' } }], tags: k % 3 ? [] : [{ name: 'gift' }], created_at: iso(T0 + k * 2 * HOUR), modified_at: iso(T0 + k * 2 * HOUR) });
  for (let k = 0; k < 230; k += 1) addShipment(k);
  const labels = [0, 1, 2].map((k) => ({ label_id: `se-l-${k}`, status: 'completed', shipment_id: `se-${1000 + k}`, ship_date: '2026-11-02T00:00:00Z', carrier_id: 'se-1', carrier_code: 'stamps_com', service_code: 'usps_priority_mail', tracking_number: `9400${k}`, tracking_status: 'in_transit', voided: k === 2, is_return_label: false, shipment_cost: { currency: 'usd', amount: 7.5 + k }, insurance_cost: { currency: 'usd', amount: 0 }, created_at: iso(T0 + k * 24 * HOUR) }));
  const carriers = [{ carrier_id: 'se-1', carrier_code: 'stamps_com', account_number: 'acct1', friendly_name: 'Stamps.com', nickname: 'Main', primary: true, requires_funded_amount: true, balance: 25.4, services: [{ service_code: 'usps_priority_mail' }] }];
  const warehouses = [{ warehouse_id: 'se-77', name: 'Austin DC', is_default: true, origin_address: { city_locality: 'Austin', country_code: 'US' }, created_at: iso(T0) }];
  const page = (name, rows, q, field, param) => {
    const since = q.get(param);
    const list = since ? rows.filter((r) => r[field] >= since) : rows;
    const size = Number(q.get('page_size') || 25);
    const p = Number(q.get('page') || 1);
    const pages = Math.max(1, Math.ceil(list.length / size));
    return { json: { [name]: list.slice((p - 1) * size, p * size), total: list.length, page: p, pages, links: { next: p < pages ? { href: `${ORIGIN}/v1/${name}?page=${p + 1}` } : {} } } };
  };
  const handler = (req) => {
    if (req.headers['api-key'] !== KEY) return { status: 401, json: { errors: [{ message: 'The API key is invalid.' }] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { errors: [{ message: 'Too many requests.' }] } };
    if (req.path === '/v1/shipments') return page('shipments', shipments, req.query, 'modified_at', 'modified_at_start');
    if (req.path === '/v1/labels') return page('labels', labels, req.query, 'created_at', 'created_at_start');
    if (req.path === '/v1/carriers') return { json: { carriers } };
    if (req.path === '/v1/warehouses') return { json: { warehouses } };
    return { status: 404, json: { errors: [{ message: 'Not found' }] } };
  };
  return { key: KEY, handler, advance: () => addShipment(230) };
};

module.exports = { createShipEngineApi, ORIGIN };
