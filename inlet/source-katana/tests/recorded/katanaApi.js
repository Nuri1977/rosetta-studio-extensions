'use strict';
// Recorded Katana API for the tests, written by hand in the shape of Katana's
// API documentation (developer.katanamrp.com); NOT captured from a real
// account. Every name, SKU and address in it is made up.
//
// Authorization: Bearer <key>. Lists are { data } and take page, limit (250 at
// most) and updated_at_min. Errors are { statusCode, name, message }.

const ORIGIN = 'https://api.katanamrp.com';
const KEY = 'kt-0000-example-key';
const HOUR = 3600 * 1000;

const createKatanaApi = () => {
  let calls = 0;
  const T0 = Date.now() - 30 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString();
  const t = (k) => ({ created_at: iso(T0 + k * HOUR), updated_at: iso(T0 + (k + 1) * HOUR) });
  const data = {
    products: [1, 2].map((id) => ({ id, name: `Chair ${id}`, uom: 'pcs', category_name: 'Furniture', is_sellable: true, is_producible: true, is_purchasable: false, is_auto_assembly: false, batch_tracked: false, serial_tracked: false, default_supplier_id: null, purchase_uom: null, purchase_uom_conversion_rate: null, additional_info: '', variants: [{ id: id * 10, sku: `CH-${id}` }], archived_at: null, ...t(id) })),
    materials: [1].map((id) => ({ id: 100 + id, name: 'Oak plank', uom: 'm', category_name: 'Wood', is_sellable: false, batch_tracked: true, default_supplier_id: 7, purchase_uom: 'plank', purchase_uom_conversion_rate: 2.5, additional_info: '', variants: [{ id: 1001, sku: 'OAK' }], archived_at: null, ...t(id) })),
    variants: Array.from({ length: 560 }, (_, k) => ({ id: k + 1, sku: `SKU-${k}`, type: k % 10 ? 'product' : 'material', product_id: k % 10 ? 1 : null, material_id: k % 10 ? null : 101, sales_price: 49.9, purchase_price: 12.5, internal_barcode: `0${k}`, registered_barcode: null, supplier_item_codes: [], lead_time: 3, minimum_order_quantity: 1, config_attributes: [{ config_name: 'Color', config_value: 'Oak' }], ...t(k) })),
    customers: [{ id: 1, name: 'Acme GmbH', first_name: 'Anna', last_name: 'Example', company: 'Acme GmbH', email: 'anna@example.com', phone: '', currency: 'EUR', category: 'Retail', reference_id: 'C-1', discount_rate: 5, default_billing_id: 11, default_shipping_id: 12, comment: '', ...t(1) }],
    suppliers: [{ id: 7, name: 'Timber Co', email: 'sales@example.org', phone: '', currency: 'EUR', comment: '', ...t(1) }],
    locations: [{ id: 3, name: 'Main', legal_name: 'Acme Workshop GmbH', address_id: 9, is_primary: true, sales_allowed: true, purchase_allowed: true, manufacturing_allowed: true, address: { city: 'Berlin', country: 'DE' }, ...t(0) }],
    sales_orders: [1, 2, 3].map((id) => ({ id, order_no: `SO-${id}`, customer_id: 1, location_id: 3, status: 'NOT_SHIPPED', source: 'api', currency: 'EUR', conversion_rate: 1, total: 99.8, total_in_base_currency: 99.8, customer_ref: '', production_status: 'NONE', invoicing_status: 'NOT_INVOICED', ecommerce_order_type: null, ecommerce_store_name: null, ecommerce_order_id: null, additional_info: '', sales_order_rows: [{ id: id * 7, variant_id: 1, quantity: 2, price_per_unit: 49.9 }], order_created_date: iso(T0 + id * HOUR), delivery_date: iso(T0 + 100 * HOUR), picked_date: null, ...t(id) })),
    manufacturing_orders: [{ id: 40, order_no: 'MO-40', status: 'IN_PROGRESS', variant_id: 1, location_id: 3, sales_order_id: 1, planned_quantity: 2, actual_quantity: null, is_linked_to_sales_order: true, ingredient_availability: 'IN_STOCK', total_cost: 25, total_actual_time: 1.5, total_planned_time: 2, additional_info: '', order_created_date: iso(T0), production_deadline_date: iso(T0 + 48 * HOUR), done_date: null, ...t(2) }],
    purchase_orders: [{ id: 50, order_no: 'PO-50', status: 'NOT_RECEIVED', billing_status: 'NOT_BILLED', last_document_status: 'NOT_SENT', entity_type: 'regular', supplier_id: 7, location_id: 3, currency: 'EUR', total: 250, total_in_base_currency: 250, ingredient_availability: null, additional_info: '', purchase_order_rows: [{ id: 501, variant_id: 1001, quantity: 100, price_per_unit: 2.5 }], order_created_date: iso(T0), expected_arrival_date: iso(T0 + 72 * HOUR), ...t(3) }],
  };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { statusCode: 401, name: 'UnauthorizedError', message: 'Unauthorized' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { statusCode: 429, name: 'TooManyRequests', message: 'Too many requests' } };
    const name = req.path.replace(/^\/v1\//, '');
    if (!data[name]) return { status: 404, json: { statusCode: 404, name: 'NotFoundError', message: 'Not found' } };
    let all = data[name];
    const since = req.query.get('updated_at_min');
    if (since) all = all.filter((r) => r.updated_at >= since);
    const limit = Math.min(Number(req.query.get('limit') || 50), 250);
    const page = Number(req.query.get('page') || 1);
    return { json: { data: all.slice((page - 1) * limit, page * limit) } };
  };
  const advance = () => {
    data.sales_orders[0] = { ...data.sales_orders[0], status: 'DELIVERED', updated_at: iso(Date.now()) };
    data.customers.push({ ...data.customers[0], id: 2, name: 'Globex', updated_at: iso(Date.now()) });
  };
  return { handler, key: KEY, advance };
};

module.exports = { createKatanaApi, ORIGIN };
