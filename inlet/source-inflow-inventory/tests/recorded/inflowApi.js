'use strict';
// Recorded inFlow Inventory Cloud API for the tests, written by hand in the
// shape of inFlow's API documentation (cloudapi.inflowinventory.com/docs);
// NOT captured from a real account. Every name in it is made up.
//
// Bearer API key, the company ID first in the path, and an Accept header
// that names the API version. Lists answer a plain array and take count (how
// many) and after (the id of the last record of the previous page).

const ORIGIN = 'https://cloudapi.inflowinventory.com';
const COMPANY = '9b2f5c1e-0000-4000-8000-00000000c0de';
const KEY = 'inflow-recorded-key';
const iso = (t) => new Date(t).toISOString();
const T0 = Date.UTC(2026, 0, 1);
const g = (p, k) => `${p}0000000-0000-4000-8000-${String(k).padStart(12, '0')}`;

const createInflowApi = () => {
  let calls = 0;
  const products = [];
  const addProduct = (k) => products.push({ productId: g('a', k), name: `Widget ${k}`, sku: `W-${k}`, barcode: null, description: '', itemType: k % 10 ? 'StockedProduct' : 'Service', categoryId: g('c', k % 3), isActive: k % 17 !== 0, lastModifiedDateTime: iso(T0 + k * 60000), timestamp: `0000000000${k}` });
  for (let k = 0; k < 230; k += 1) addProduct(k);
  const customers = Array.from({ length: 105 }, (_, k) => ({ customerId: g('b', k), name: `Customer ${k}`, email: `c${k}@example.com`, phone: null, contactName: `Contact ${k}`, isActive: true, lastModifiedDateTime: iso(T0), timestamp: '01' }));
  const vendors = [{ vendorId: g('d', 1), name: 'Supply Co', email: 'sales@supply.example', phone: null, isActive: true, lastModifiedDateTime: iso(T0), timestamp: '01' }];
  const locations = [{ locationId: g('e', 1), name: 'Main warehouse', abbreviation: 'MAIN', isActive: true, timestamp: '01' }, { locationId: g('e', 2), name: 'Shop', abbreviation: 'SHOP', isActive: true, timestamp: '01' }];
  const sales = Array.from({ length: 40 }, (_, k) => ({ salesOrderId: g('f', k), orderNumber: `SO-${1000 + k}`, customerId: g('b', k % 105), locationId: g('e', 1 + (k % 2)), orderDate: iso(T0 + k * 86400000), inventoryStatus: k % 4 ? 'Fulfilled' : 'Unfulfilled', paymentStatus: k % 3 ? 'Paid' : 'Owing', total: 100 + k, currencyId: g('9', 1), lastModifiedDateTime: iso(T0 + k * 86400000), timestamp: '01' }));
  const purchases = Array.from({ length: 6 }, (_, k) => ({ purchaseOrderId: g('7', k), orderNumber: `PO-${100 + k}`, vendorId: g('d', 1), locationId: g('e', 1), orderDate: iso(T0 + k * 86400000), inventoryStatus: 'Received', paymentStatus: 'Paid', total: 500 + k, lastModifiedDateTime: iso(T0), timestamp: '01' }));
  const lists = { products: [products, 'productId'], customers: [customers, 'customerId'], vendors: [vendors, 'vendorId'], locations: [locations, 'locationId'], 'sales-orders': [sales, 'salesOrderId'], 'purchase-orders': [purchases, 'purchaseOrderId'] };
  const handler = (req) => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return { status: 401, json: { message: 'Invalid API key' } };
    if (!String(req.headers.accept || '').includes('version=')) return { status: 400, json: { message: 'Accept header must name an API version' } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { message: 'Too many requests' } };
    const [, company, name] = req.path.split('/');
    if (company !== COMPANY) return { status: 404, json: { message: 'Company not found' } };
    const entry = lists[name];
    if (!entry) return { status: 404, json: { message: 'Not found' } };
    const [all, id] = entry;
    const count = Math.min(Number(req.query.get('count') || 100), 100);
    const after = req.query.get('after');
    const from = after ? all.findIndex((r) => r[id] === after) + 1 : 0;
    return { json: all.slice(from, from + count) };
  };
  return { company: COMPANY, key: KEY, handler, advance: () => { addProduct(230); products[8].name = 'Widget 8, renamed'; } };
};

module.exports = { createInflowApi, ORIGIN };
