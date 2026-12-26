'use strict';
// Recorded sevDesk API for the tests, written by hand in the shape of
// sevDesk's API reference (api.sevdesk.de); NOT captured from a real account.
// Every name and address in it is made up.
//
// Token in the Authorization header, no prefix. Lists answer { objects } and
// take limit and offset. Numbers and ids are text. Errors are
// { error: { message, code } }; one 429.

const ORIGIN = 'https://my.sevdesk.de';
const TOKEN = 'sd_recorded_token';
const HOUR = 3600 * 1000;

const createSevdeskApi = () => {
  let calls = 0;
  const T0 = Date.now() - 60 * 24 * HOUR;
  const iso = (t) => new Date(t).toISOString().replace('Z', '+01:00').replace(/\.\d{3}/, '');
  const ref = (n, id) => ({ id: String(id), objectName: n });
  const contacts = Array.from({ length: 150 }, (_, k) => ({ id: String(3000 + k), objectName: 'Contact', create: iso(T0 + k * HOUR), update: iso(T0 + k * HOUR), name: k % 3 ? `Firma ${k} GmbH` : null, surename: k % 3 ? null : 'Max', familyname: k % 3 ? null : `Muster${k}`, customerNumber: String(1000 + k), category: ref('Category', k % 3 ? 3 : 2), parent: null, status: '1000', description: null, defaultTimeToPay: '14' }));
  const inv = (k) => ({ id: String(8000 + k), objectName: 'Invoice', create: iso(T0 + k * HOUR), update: iso(T0 + k * HOUR), invoiceNumber: `RE-${1000 + k}`, contact: ref('Contact', 3000 + (k % 150)), invoiceDate: iso(T0 + k * HOUR), deliveryDate: iso(T0 + k * HOUR), payDate: k % 6 ? iso(T0 + k * HOUR + 7 * 24 * HOUR) : null, header: `Rechnung Nr. RE-${1000 + k}`, status: k % 6 ? '1000' : '200', invoiceType: 'RE', currency: 'EUR', sumNet: '100', sumTax: '19', sumGross: '119', sumDiscounts: '0', timeToPay: '14' });
  const invoices = Array.from({ length: 230 }, (_, k) => inv(k));
  const orders = [{ id: '1', objectName: 'Order', create: iso(T0), update: iso(T0), orderNumber: 'AN-1', contact: ref('Contact', 3000), orderDate: iso(T0), header: 'Angebot', status: '200', orderType: 'AN', currency: 'EUR', sumNet: '500', sumTax: '95', sumGross: '595' }];
  const vouchers = Array.from({ length: 3 }, (_, k) => ({ id: String(60 + k), objectName: 'Voucher', create: iso(T0), update: iso(T0), voucherDate: iso(T0), supplier: null, supplierName: 'Bürobedarf AG', description: `Beleg ${k}`, status: '1000', creditDebit: 'C', voucherType: 'VOU', currency: 'EUR', sumNet: '42.02', sumTax: '7.98', sumGross: '50', payDate: iso(T0) }));
  const parts = [{ id: '11', objectName: 'Part', create: iso(T0), update: iso(T0), name: 'Beratung', partNumber: 'B-1', text: null, stock: '0', price: '90', priceNet: '90', priceGross: '107.1', taxRate: '19', status: '100' }];
  const list = (rows, q) => { const o = Number(q.get('offset') || 0); return { json: { objects: rows.slice(o, o + Number(q.get('limit') || 100)) } }; };
  const handler = (req) => {
    if (req.headers.authorization !== TOKEN) return { status: 401, json: { objects: null, error: { message: 'Authentication required', code: null } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { error: { message: 'Too many requests' } } };
    const routes = { Contact: contacts, Invoice: invoices, Order: orders, Voucher: vouchers, Part: parts };
    const m = req.path.match(/^\/api\/v1\/([A-Za-z]+)$/);
    if (m && routes[m[1]]) return list(routes[m[1]], req.query);
    return { status: 404, json: { error: { message: 'Not found' } } };
  };
  return { handler, advance: () => invoices.push(inv(230)) };
};

module.exports = { createSevdeskApi, ORIGIN };
