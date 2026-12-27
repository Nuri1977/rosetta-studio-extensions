'use strict';
// Recorded InvenTree REST API for the tests, written by hand in the shape of
// InvenTree's API documentation (docs.inventree.org/en/latest/api/); NOT
// captured from a real server. Every part, company and order in it is made up.
//
// Authorization: Token <token>. Lists given a limit answer
// { count, next, previous, results }, paged with limit and offset.

const ORIGIN = 'https://inventree.example.com';
const TOKEN = 'inv-recorded0123456789';

const createInventreeApi = () => {
  let calls = 0;
  const part = (k) => ({ pk: k, name: `Resistor ${k}k`, IPN: `R-${k}`, description: `${k}k ohm resistor`, revision: 'A', keywords: 'smd', category: 2, units: 'pcs', active: true, assembly: false, component: true, purchaseable: true, salable: false, trackable: false, virtual: false, in_stock: 100 * k, minimum_stock: 10, creation_date: `2026-11-${String((k % 28) + 1).padStart(2, '0')}` });
  const data = {
    '/api/part/category/': [{ pk: 1, name: 'Electronics', description: '', parent: null, pathstring: 'Electronics', level: 0, part_count: 0, structural: true, default_location: null }, { pk: 2, name: 'Resistors', description: 'Passive', parent: 1, pathstring: 'Electronics/Resistors', level: 1, part_count: 3, structural: false, default_location: 1 }],
    '/api/part/': Array.from({ length: 102 }, (_, i) => part(i + 1)),
    '/api/stock/location/': [{ pk: 1, name: 'Shelf A', description: '', parent: null, pathstring: 'Shelf A', level: 0, items: 2, structural: false, external: false }],
    '/api/stock/': [{ pk: 10, part: 1, quantity: 100, location: 1, serial: null, batch: 'B1', status: 10, status_text: 'OK', purchase_price: '0.0100', purchase_price_currency: 'EUR', supplier_part: null, customer: null, expiry_date: null, stocktake_date: '2026-12-01', updated: '2026-12-20T10:00:00Z' }, { pk: 11, part: 2, quantity: 200, location: 1, serial: null, batch: '', status: 55, status_text: 'Damaged', purchase_price: null, purchase_price_currency: '', supplier_part: null, customer: null, expiry_date: null, stocktake_date: null, updated: '2026-12-21T10:00:00Z' }],
    '/api/company/': [{ pk: 1, name: 'Parts Supplier Ltd', description: '', website: 'https://supplier.example.com', email: 'sales@supplier.example.com', phone: '', currency: 'EUR', active: true, is_customer: false, is_supplier: true, is_manufacturer: false }, { pk: 2, name: 'Robot Shop', description: '', website: '', email: '', phone: '', currency: 'USD', active: true, is_customer: true, is_supplier: false, is_manufacturer: false }],
    '/api/order/po/': [{ pk: 1, reference: 'PO-0001', supplier: 1, supplier_reference: 'Q-55', description: 'Resistors', status: 20, status_text: 'Placed', line_items: 2, total_price: '25.00', order_currency: 'EUR', creation_date: '2026-12-01', issue_date: '2026-12-02', target_date: '2026-12-15', complete_date: null }],
    '/api/order/so/': [{ pk: 1, reference: 'SO-0001', customer: 2, customer_reference: '', description: '', status: 10, status_text: 'Pending', line_items: 1, total_price: '40.00', order_currency: 'USD', creation_date: '2026-12-05', target_date: '2026-12-30', shipment_date: null }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Token ${TOKEN}`) return { status: 401, json: { detail: 'Invalid token.' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { detail: 'Request was throttled.' } };
    if (req.path === '/api/user/me/') return { json: { pk: 1, username: 'inlet', first_name: '', last_name: '', email: '' } };
    const rows = data[req.path];
    if (!rows) return { status: 404, json: { detail: 'Not found.' } };
    const limit = Number(req.query.get('limit') || 0);
    const offset = Number(req.query.get('offset') || 0);
    if (!limit) return { json: rows };
    const results = rows.slice(offset, offset + limit);
    const next = offset + limit < rows.length ? `${ORIGIN}${req.path}?limit=${limit}&offset=${offset + limit}` : null;
    return { json: { count: rows.length, next, previous: offset ? `${ORIGIN}${req.path}?limit=${limit}` : null, results } };
  };
  const advance = () => { data['/api/part/'].push(part(103)); data['/api/order/po/'][0].status = 30; data['/api/order/po/'][0].status_text = 'Complete'; data['/api/order/po/'][0].complete_date = '2026-12-26'; };
  return { handler, key: TOKEN, advance };
};

module.exports = { createInventreeApi, ORIGIN };
