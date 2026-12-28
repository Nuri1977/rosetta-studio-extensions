'use strict';
// Recorded Rezdy API for the tests, written by hand in the shape of Rezdy's
// API documentation (developers.rezdy.com); NOT captured from a real account.
// Every name in it is made up.
//
// apiKey in the query on https://api.rezdy.com/v1. Lists answer
// { requestStatus: { success, version }, <list> } with limit (100 at most) and
// offset; bookings take updatedSince. Errors carry
// requestStatus.error.errorMessage. One 429.

const ORIGIN = 'https://api.rezdy.com';
const KEY = 'rezdy_recorded_key';
const DAY = 86400000;
const iso = (t) => `${new Date(t).toISOString().slice(0, 19)}Z`;

const createRezdyApi = () => {
  let calls = 0;
  const T0 = Date.now() - 120 * DAY;
  const products = [];
  for (let k = 1; k <= 7; k += 1) products.push({ productCode: `P${1000 + k}`, name: `Boat tour ${k}`, shortDescription: 'Two hours on the lake', productType: 'DAYTOUR', internalCode: `bt${k}`, supplierId: 77, supplierName: 'Lake Tours', timezone: 'Europe/Skopje', advertisedPrice: 25 + k, currency: 'EUR', durationMinutes: 120, bookingMode: 'INVENTORY', confirmMode: 'AUTOCONFIRM', quantityRequiredMin: 1, quantityRequiredMax: 12, priceOptions: [{ id: k, price: 25 + k, label: 'Adult' }], locationAddress: { city: 'Ohrid', countryCode: 'mk' } });
  const bookings = [];
  const add = (k, t) => bookings.push({ orderNumber: `R${String(k).padStart(5, '0')}`, status: 'CONFIRMED', supplierId: 77, supplierName: 'Lake Tours', customer: { id: 3000 + k, firstName: `Ana${k}`, lastName: 'Test', email: `c${k}@example.com` }, items: [{ productCode: 'P1001', startTimeLocal: '2026-07-01 10:00:00', quantities: [{ optionLabel: 'Adult', value: 2 }] }], totalAmount: 52, totalCurrency: 'EUR', totalPaid: 52, totalDue: 0, source: 'ONLINE', sourceChannel: 'Website', comments: '', payments: [{ type: 'CREDITCARD', amount: 52 }], dateCreated: iso(t), dateConfirmed: iso(t), dateUpdated: iso(t) });
  for (let k = 1; k <= 230; k += 1) add(k, T0 + k * 9 * 3600000);
  const categories = [{ id: 1, name: 'Boat tours', isVisible: true, image: null }, { id: 2, name: 'Hiking', isVisible: false, image: null }];
  const page = (key, rows, q) => {
    const limit = Math.min(Number(q.get('limit') || 100), 100);
    const offset = Number(q.get('offset') || 0);
    return { json: { requestStatus: { success: true, version: 'v1' }, [key]: rows.slice(offset, offset + limit) } };
  };
  const handler = (req) => {
    if (req.query.get('apiKey') !== KEY) return { status: 401, json: { requestStatus: { success: false, error: { errorCode: '1', errorMessage: 'Invalid apiKey' }, version: 'v1' } } };
    calls += 1;
    if (calls === 3) return { status: 429, headers: { 'retry-after': '1' }, json: { requestStatus: { success: false, error: { errorCode: '429', errorMessage: 'Too many requests' } } } };
    if (req.path === '/v1/products') return page('products', products, req.query);
    if (req.path === '/v1/categories') return page('categories', categories, req.query);
    if (req.path === '/v1/bookings') {
      const since = req.query.get('updatedSince');
      if (since && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(since)) return { status: 400, json: { requestStatus: { success: false, error: { errorCode: '2', errorMessage: `Bad updatedSince ${since}` } } } };
      return page('bookings', bookings.filter((b) => !since || b.dateUpdated >= since), req.query);
    }
    return { status: 404, json: { requestStatus: { success: false, error: { errorCode: '404', errorMessage: 'Not found' } } } };
  };
  return { key: KEY, handler, advance: () => { bookings[0].status = 'CANCELLED'; bookings[0].dateUpdated = iso(Date.now() - 60000); add(231, Date.now() - 30000); } };
};

module.exports = { createRezdyApi, ORIGIN };
