'use strict';
// Recorded Odoo JSON-2 API (Odoo 19) for the tests, written by hand in the
// shape of the Odoo external API documentation; NOT captured from a real
// database. Every name and amount in it is made up.
//
// Authorization: bearer <API key>. POST /json/2/<model>/<method> with the
// method's arguments as JSON; search_read takes domain, fields, order, limit
// and offset and answers a bare array. Empty fields are false, links to other
// records are [id, "name"], times are "YYYY-MM-DD HH:MM:SS" (UTC). Errors are
// { name, message, arguments }; one 429.

const ORIGIN = 'https://acme.odoo.com';
const KEY = 'odoo-recorded-api-key';
const DAY = 24 * 3600 * 1000;

const createOdooApi = () => {
  let calls = 0;
  const T0 = Date.now() - 40 * DAY;
  const odt = (t) => new Date(t).toISOString().slice(0, 19).replace('T', ' ');
  const partner = (k) => ({ id: k, name: k === 1 ? 'Acme Corp' : `Person ${k}`, display_name: k === 1 ? 'Acme Corp' : `Acme Corp, Person ${k}`, is_company: k === 1, company_type: k === 1 ? 'company' : 'person', email: k % 3 ? `p${k}@example.com` : false, phone: false, street: false, city: 'Skopje', zip: false, country_id: [124, 'North Macedonia'], parent_id: k === 1 ? false : [1, 'Acme Corp'], user_id: false, customer_rank: 1, supplier_rank: 0, vat: false, active: k !== 5, create_date: odt(T0 + k * 600000), write_date: odt(T0 + k * 600000) });
  const data = {
    'res.partner': Array.from({ length: 450 }, (_, k) => partner(k + 1)),
    'product.template': [{ id: 1, name: 'Consulting hour', default_code: 'CONS', type: 'service', list_price: 90, standard_price: 0, categ_id: [1, 'All'], sale_ok: true, purchase_ok: false, active: true, create_date: odt(T0), write_date: odt(T0) }],
    'sale.order': [{ id: 1, name: 'S00001', state: 'sale', date_order: odt(T0 + DAY), partner_id: [1, 'Acme Corp'], user_id: [2, 'Mitchell Admin'], currency_id: [1, 'EUR'], amount_untaxed: 900, amount_tax: 162, amount_total: 1062, invoice_status: 'invoiced', create_date: odt(T0 + DAY), write_date: odt(T0 + DAY) }],
    'account.move': [
      { id: 1, name: 'INV/2026/00001', move_type: 'out_invoice', state: 'posted', payment_state: 'not_paid', invoice_date: '2026-12-01', invoice_date_due: '2026-12-31', partner_id: [1, 'Acme Corp'], currency_id: [1, 'EUR'], amount_untaxed: 900, amount_tax: 162, amount_total: 1062, amount_residual: 1062, invoice_origin: 'S00001', create_date: odt(T0 + 2 * DAY), write_date: odt(T0 + 2 * DAY) },
      { id: 2, name: 'BILL/2026/00001', move_type: 'in_invoice', state: 'posted', payment_state: 'paid', invoice_date: '2026-12-02', invoice_date_due: false, partner_id: [3, 'Person 3'], currency_id: [1, 'EUR'], amount_untaxed: 10, amount_tax: 0, amount_total: 10, amount_residual: 0, invoice_origin: false, create_date: odt(T0 + 2 * DAY), write_date: odt(T0 + 2 * DAY) },
    ],
    'crm.lead': [{ id: 1, name: 'Website redesign', type: 'opportunity', stage_id: [2, 'Qualified'], partner_id: [1, 'Acme Corp'], user_id: [2, 'Mitchell Admin'], email_from: 'cto@example.com', expected_revenue: 12000, probability: 40, date_deadline: false, date_closed: false, active: true, create_date: odt(T0 + 3 * DAY), write_date: odt(T0 + 3 * DAY) }],
  };
  const matches = (r, [f, op, v]) => (op === '>=' ? r[f] >= v : op === 'in' ? v.includes(r[f]) : op === '=' ? r[f] === v : true);
  const handler = (req) => {
    if (req.headers.authorization !== `bearer ${KEY}` && req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { name: 'werkzeug.exceptions.Unauthorized', message: 'Invalid apikey', arguments: ['Invalid apikey', 401] } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { name: 'werkzeug.exceptions.TooManyRequests', message: 'Too Many Requests' } };
    const m = /^\/json\/2\/([a-z_.]+)\/(search_read|search_count)$/.exec(req.path);
    if (!m || req.method !== 'POST' || !data[m[1]]) return { status: 404, json: { name: 'werkzeug.exceptions.NotFound', message: 'Not Found' } };
    const b = req.body || {};
    const domain = b.domain || [];
    const all = data[m[1]].filter((r) => domain.every((d) => matches(r, d)) && (b.context && b.context.active_test === false ? true : r.active !== false));
    if (m[2] === 'search_count') return { json: all.length };
    if (b.order !== 'write_date asc, id asc') return { status: 422, json: { name: 'ValueError', message: 'unexpected order' } };
    all.sort((x, y) => x.write_date.localeCompare(y.write_date) || x.id - y.id);
    const rows = all.slice(b.offset || 0, (b.offset || 0) + (b.limit || all.length)).map((r) => Object.fromEntries(['id', ...b.fields].map((f) => [f, r[f]])));
    return { json: rows };
  };
  const advance = () => {
    const p = data['res.partner'];
    p.push({ ...partner(451), create_date: odt(Date.now() - 60000), write_date: odt(Date.now() - 60000) });
    p[9] = { ...p[9], email: 'new@example.com', write_date: odt(Date.now() - 30000) };
    data['account.move'][0] = { ...data['account.move'][0], payment_state: 'paid', amount_residual: 0, write_date: odt(Date.now() - 20000) };
  };
  return { handler, key: KEY, advance };
};

module.exports = { createOdooApi, ORIGIN };
