'use strict';
// Recorded Frappe REST API of an ERPNext site for the tests, written by hand
// in the shape of the Frappe documentation (docs.frappe.io/framework/user/en/api/rest);
// NOT captured from a real site. Every name and ID in it is made up.
//
// "Authorization: token key:secret". Lists page with limit_start and
// limit_page_length and answer { data }. Times have no zone. Errors are
// { exc_type, exception }.

const ORIGIN = 'https://acme.erpnext.com';
const KEY = 'erp_key';
const SECRET = 'erp_secret';

const createErpnextApi = () => {
  let calls = 0;
  const t = (d) => `2026-10-${String(d).padStart(2, '0')} 08:00:00.000000`;
  const meta = (k) => ({ owner: 'Administrator', creation: t(1 + (k % 25)), modified: t(2 + (k % 25)), modified_by: 'Administrator', docstatus: 0, idx: 0 });
  const customer = (k) => ({ name: `CUST-${String(k).padStart(4, '0')}`, customer_name: `Customer ${k}`, customer_type: k % 2 ? 'Company' : 'Individual', customer_group: 'Commercial', territory: 'Europe', default_currency: 'EUR', email_id: null, mobile_no: null, tax_id: null, disabled: 0, ...meta(k) });
  const customers = Array.from({ length: 101 }, (_, k) => customer(k + 1));
  const suppliers = [{ name: 'SUP-0001', supplier_name: 'Parts Ltd', supplier_type: 'Company', supplier_group: 'Raw Material', country: 'Germany', default_currency: 'EUR', tax_id: 'DE123', disabled: 0, ...meta(1) }];
  const items = [{ name: 'WIDGET', item_code: 'WIDGET', item_name: 'Widget', item_group: 'Products', stock_uom: 'Nos', is_stock_item: 1, is_sales_item: 1, is_purchase_item: 1, has_variants: 0, standard_rate: 12.5, valuation_rate: 7.25, brand: null, description: '<p>Widget</p>', disabled: 0, ...meta(2) }];
  const orders = [{ name: 'SAL-ORD-2026-00001', customer: 'CUST-0001', customer_name: 'Customer 1', company: 'Acme', transaction_date: '2026-10-03', delivery_date: '2026-10-10', currency: 'EUR', total_qty: 4, net_total: 50, total_taxes_and_charges: 9.5, grand_total: 59.5, per_delivered: 100, per_billed: 0, status: 'To Bill', ...meta(3), docstatus: 1 }];
  const invoices = [{ name: 'ACC-SINV-2026-00001', customer: 'CUST-0001', customer_name: 'Customer 1', company: 'Acme', posting_date: '2026-10-11', due_date: '2026-11-10', currency: 'EUR', net_total: 50, total_taxes_and_charges: 9.5, grand_total: 59.5, outstanding_amount: 59.5, is_return: 0, status: 'Unpaid', ...meta(4), docstatus: 1 }];
  const handler = (req) => {
    if (req.headers.authorization !== `token ${KEY}:${SECRET}`) return { status: 401, json: { exc_type: 'AuthenticationError', exception: 'frappe.exceptions.AuthenticationError' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { exc_type: 'RateLimitExceededError', exception: 'Too many requests' } };
    if (req.path === '/api/method/frappe.auth.get_logged_user') return { json: { message: 'reader@example.com' } };
    const list = { Customer: customers, Supplier: suppliers, Item: items, 'Sales Order': orders, 'Sales Invoice': invoices }[decodeURIComponent(req.path.replace('/api/resource/', ''))];
    if (!list) return { status: 404, json: { exc_type: 'DoesNotExistError', exception: 'DocType not found' } };
    if (req.query.get('fields') !== '["*"]') return { json: { data: list.map((r) => ({ name: r.name })) } };
    const from = Number(req.query.get('limit_start') || 0); const lim = Number(req.query.get('limit_page_length') || 20);
    return { json: { data: list.slice(from, from + lim) } };
  };
  const advance = () => { customers.push(customer(102)); items.push({ ...items[0], name: 'GADGET', item_code: 'GADGET', item_name: 'Gadget' }); };
  return { handler, key: KEY, secret: SECRET, advance };
};

module.exports = { createErpnextApi, ORIGIN };
